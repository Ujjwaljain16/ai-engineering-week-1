import { tool } from "langchain";
import * as z from "zod";
import { MAX_EXPENSE, formatINR } from "./ledger.js";

const json = (value) => JSON.stringify(value);

/** The four read-only tools from the brief, plus the optional add_expense tool, all bound to one ledger. */
export function createExpenseTools(ledger) {
  const getTotalExpenses = tool(async () => json(ledger.total()), {
    name: "get_total_expenses",
    description: "Returns the total amount spent this month across all categories, in INR.",
    schema: z.object({}),
  });

  const getCategoryExpenses = tool(async ({ category }) => json(ledger.categoryTotal(category)), {
    name: "get_category_expenses",
    description:
      "Returns how much was spent in one category this month, in INR. Returns found=false with the list of known " +
      "categories when nothing is recorded in that category.",
    schema: z.object({
      category: z.string().trim().min(1).max(50).describe('One spending category, for example "food" or "travel".'),
    }),
  });

  const getExpenseBreakdown = tool(async () => json(ledger.breakdown()), {
    name: "get_expense_breakdown",
    description:
      "Returns spending grouped by category, sorted from highest to lowest, with each category's share of total " +
      "spending and the highest category. Use it to compare categories or to ground saving suggestions.",
    schema: z.object({}),
  });

  const getBudgetStatus = tool(async ({ proposedAmount }) => json(ledger.budgetStatus(proposedAmount)), {
    name: "get_budget_status",
    description:
      "Returns the monthly budget, total spent and remaining balance in INR. Pass proposedAmount to check whether " +
      "an extra purchase fits; the result then says how much would remain or by how much the budget is exceeded.",
    schema: z.object({
      proposedAmount: z
        .number()
        .positive()
        .max(MAX_EXPENSE)
        .optional()
        .describe("Optional extra amount in INR the user is considering spending."),
    }),
  });

  const addExpense = tool(
    async ({ category, amount }, config) => {
      // Permission comes from the HTTP request (allowChanges: true), never from the model.
      if (config?.context?.allowChanges !== true) {
        return json({
          status: "authorization_required",
          changed: false,
          message: 'No expense was added. The user must resend the request with "allowChanges": true to permit changes.',
        });
      }
      const added = ledger.addExpense({ category, amount });
      return json({
        status: "added",
        changed: true,
        expense: { ...added, formatted: formatINR(added.amount) },
        newTotalSpent: ledger.total().totalSpent,
        remaining: ledger.budgetStatus().remaining,
        note: "Stored in memory only; it resets when the server restarts.",
      });
    },
    {
      name: "add_expense",
      description:
        "Records a new expense. Only use it when the user explicitly asks to add or record an expense. " +
        "The application checks the user's permission and may refuse.",
      schema: z.object({
        category: z.string().trim().min(1).max(30).describe('Spending category, for example "food".'),
        amount: z.number().positive().max(MAX_EXPENSE).describe("Amount in INR; must be positive."),
      }),
    },
  );

  return { readOnly: [getTotalExpenses, getCategoryExpenses, getExpenseBreakdown, getBudgetStatus], addExpense };
}
