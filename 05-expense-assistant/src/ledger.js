// All money calculations live here, in plain JavaScript. The model only ever sees their results.

const inr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });
export const formatINR = (amount) => `INR ${inr.format(amount)}`;

// Integer paise avoid floating-point drift when amounts have decimals (0.1 + 0.2).
const toPaise = (amount) => Math.round(amount * 100);
const fromPaise = (paise) => paise / 100;
const sum = (items) => fromPaise(items.reduce((acc, e) => acc + toPaise(e.amount), 0));

export const normalizeCategory = (category) => String(category).trim().toLowerCase().replace(/\s+/g, " ");

export const MAX_EXPENSE = 1_000_000;

/** An in-memory ledger. It copies the starter data, so the original array is never mutated. */
export function createLedger(starter, budget) {
  const expenses = starter.map((e) => ({ ...e }));
  const categories = () => [...new Set(expenses.map((e) => e.category))].sort();

  function total() {
    return { totalSpent: sum(expenses), formatted: formatINR(sum(expenses)), recordCount: expenses.length, currency: "INR" };
  }

  function categoryTotal(category) {
    const wanted = normalizeCategory(category);
    const matching = expenses.filter((e) => e.category === wanted);
    if (!matching.length) {
      return { found: false, category: wanted, message: `No expenses are recorded in the category "${wanted}".`, knownCategories: categories() };
    }
    return { found: true, category: wanted, totalSpent: sum(matching), formatted: formatINR(sum(matching)), recordCount: matching.length };
  }

  function breakdown() {
    const totalSpent = sum(expenses);
    const byCategory = categories()
      .map((category) => {
        const amount = sum(expenses.filter((e) => e.category === category));
        return {
          category,
          amount,
          formatted: formatINR(amount),
          shareOfSpendingPercent: totalSpent ? Math.round((amount / totalSpent) * 1000) / 10 : 0,
          recordCount: expenses.filter((e) => e.category === category).length,
        };
      })
      .sort((a, b) => b.amount - a.amount || a.category.localeCompare(b.category));
    const top = byCategory[0]?.amount;
    return {
      currency: "INR",
      totalSpent,
      categories: byCategory,
      // An array, because two categories can tie for highest.
      highestCategories: byCategory.filter((c) => c.amount === top).map((c) => c.category),
    };
  }

  function budgetStatus(proposedAmount) {
    const totalSpent = sum(expenses);
    const remaining = fromPaise(toPaise(budget) - toPaise(totalSpent));
    const status = {
      currency: "INR",
      monthlyBudget: budget,
      totalSpent,
      remaining,
      formatted: { monthlyBudget: formatINR(budget), totalSpent: formatINR(totalSpent), remaining: formatINR(remaining) },
      percentOfBudgetUsed: Math.round((totalSpent / budget) * 1000) / 10,
      overBudget: remaining < 0,
    };
    if (proposedAmount !== undefined) {
      const after = fromPaise(toPaise(remaining) - toPaise(proposedAmount));
      status.proposedPurchase = {
        amount: proposedAmount,
        remainingAfterPurchase: after,
        fitsWithinBudget: after >= 0,
        exceedsBudgetBy: after < 0 ? -after : 0,
        formatted: { amount: formatINR(proposedAmount), remainingAfterPurchase: formatINR(after), exceedsBudgetBy: formatINR(after < 0 ? -after : 0) },
      };
    }
    return status;
  }

  /** Caller must already have checked authorization; this only validates and writes. */
  function addExpense({ category, amount }) {
    const name = normalizeCategory(category);
    if (!/^[a-z][a-z &-]{0,29}$/.test(name)) throw new Error("category must be 1-30 letters");
    if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0 || amount > MAX_EXPENSE) {
      throw new Error(`amount must be a positive number up to ${MAX_EXPENSE}`);
    }
    const expense = { id: Math.max(0, ...expenses.map((e) => e.id)) + 1, category: name, amount: fromPaise(toPaise(amount)) };
    expenses.push(expense);
    return expense;
  }

  return { total, categoryTotal, breakdown, budgetStatus, addExpense, categories };
}
