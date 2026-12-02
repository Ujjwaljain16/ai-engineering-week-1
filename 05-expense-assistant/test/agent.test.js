import { test } from "node:test";
import assert from "node:assert/strict";
import { AIMessage, fakeModel } from "langchain";
import { createApp } from "../src/app.js";
import { createExpenseAgent } from "../src/agent.js";
import { createExpenseTools } from "../src/tools.js";
import { createLedger } from "../src/ledger.js";
import { monthlyBudget, starterExpenses } from "../src/data.js";
import { memoryLog, withServer } from "./helpers.js";

const fresh = () => createLedger(starterExpenses, monthlyBudget);
const parse = async (t, args, config) => JSON.parse(await t.invoke(args, config));

test("each read-only tool returns the ledger's numbers", async () => {
  const [total, category, breakdown, budget] = createExpenseTools(fresh()).readOnly;
  assert.deepEqual(
    [total.name, category.name, breakdown.name, budget.name],
    ["get_total_expenses", "get_category_expenses", "get_expense_breakdown", "get_budget_status"],
  );
  assert.equal((await parse(total, {})).totalSpent, 13500);
  assert.equal((await parse(category, { category: "food" })).totalSpent, 2200);
  assert.deepEqual((await parse(breakdown, {})).highestCategories, ["shopping"]);
  assert.equal((await parse(budget, {})).remaining, 6500);
  assert.equal((await parse(budget, { proposedAmount: 8000 })).proposedPurchase.exceedsBudgetBy, 1500);
});

test("tool schemas reject bad arguments", async () => {
  const { readOnly, addExpense } = createExpenseTools(fresh());
  await assert.rejects(readOnly[1].invoke({ category: "" }));
  await assert.rejects(readOnly[3].invoke({ proposedAmount: -1 }));
  await assert.rejects(readOnly[3].invoke({ proposedAmount: "8000" }));
  await assert.rejects(addExpense.invoke({ category: "food", amount: 0 }, { context: { allowChanges: true } }));
});

test("add_expense refuses without permission and writes nothing", async () => {
  const ledger = fresh();
  const { addExpense } = createExpenseTools(ledger);
  const refused = await parse(addExpense, { category: "food", amount: 300 });
  assert.equal(refused.status, "authorization_required");
  assert.equal(ledger.total().totalSpent, 13500);
  const alsoRefused = await parse(addExpense, { category: "food", amount: 300 }, { context: { allowChanges: false } });
  assert.equal(alsoRefused.changed, false);
});

async function chat(model, body, ledger = fresh()) {
  const log = memoryLog();
  const res = await withServer(createApp({ agent: createExpenseAgent(model, ledger), log }), (post) => post("/expenses/chat", body));
  return { ...res, log, ledger };
}

test("combined question runs two tools and the model sees their real numbers", async () => {
  const model = fakeModel()
    .respondWithTools([{ name: "get_expense_breakdown", args: {} }, { name: "get_budget_status", args: {} }])
    .respond(new AIMessage("Shopping is highest at INR 5,500. You have INR 6,500 left of INR 20,000."));
  const { status, body, log } = await chat(model, { prompt: "Where am I spending the most money and how much budget is left?" });

  assert.equal(status, 200);
  assert.deepEqual(Object.keys(body), ["response"]);
  const toolText = model.calls[1].messages.filter((m) => m.type === "tool").map((m) => m.content).join(" ");
  assert.match(toolText, /"highestCategories":\["shopping"\]/);
  assert.match(toolText, /"remaining":6500/);
  assert.ok(log.lines.some((l) => l.includes("agent done: 2 tool call(s) [get_expense_breakdown, get_budget_status]")));
});

test("over HTTP: add_expense without allowChanges changes nothing", async () => {
  const model = fakeModel()
    .respondWithTools([{ name: "add_expense", args: { category: "food", amount: 300 } }])
    .respond(new AIMessage("Nothing was changed. Resend with allowChanges: true."));
  const { status, ledger } = await chat(model, { prompt: "Add 300 for food" });
  assert.equal(status, 200);
  assert.equal(ledger.total().totalSpent, 13500);
  assert.match(model.calls[1].messages.at(-1).content, /authorization_required/);
});

test("over HTTP: add_expense with allowChanges=true writes", async () => {
  const model = fakeModel()
    .respondWithTools([{ name: "add_expense", args: { category: "food", amount: 300 } }])
    .respond(new AIMessage("Added INR 300 to food. This resets on restart."));
  const { status, ledger } = await chat(model, { prompt: "Add 300 for food", allowChanges: true });
  assert.equal(status, 200);
  assert.equal(ledger.total().totalSpent, 13800);
});

test("validation: bad prompt or non-boolean allowChanges → 400, no model call", async () => {
  const model = fakeModel();
  const app = createApp({ agent: createExpenseAgent(model, fresh()), log: memoryLog() });
  await withServer(app, async (post) => {
    assert.equal((await post("/expenses/chat", { prompt: "" })).status, 400);
    assert.equal((await post("/expenses/chat", { prompt: "add 5", allowChanges: "yes" })).status, 400);
    assert.equal((await post("/expenses/chat", "not json")).status, 400);
  });
  assert.equal(model.callCount, 0);
});

test("model failure → 502", async () => {
  const { status } = await chat(fakeModel().alwaysThrow(new Error("boom")), { prompt: "How much have I spent?" });
  assert.equal(status, 502);
});
