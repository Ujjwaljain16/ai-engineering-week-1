import { test } from "node:test";
import assert from "node:assert/strict";
import { createLedger, formatINR } from "../src/ledger.js";
import { monthlyBudget, starterExpenses } from "../src/data.js";

const fresh = () => createLedger(starterExpenses, monthlyBudget);

test("matches the brief's reference table exactly", () => {
  const ledger = fresh();
  const expected = { food: 2200, travel: 1800, shopping: 5500, entertainment: 2200, utilities: 1800 };
  for (const [category, amount] of Object.entries(expected)) {
    assert.equal(ledger.categoryTotal(category).totalSpent, amount, category);
  }
  assert.equal(ledger.total().totalSpent, 13500);
  assert.equal(ledger.budgetStatus().remaining, 6500);
});

test("category lookup is case- and space-insensitive", () => {
  assert.equal(fresh().categoryTotal("  FOOD ").totalSpent, 2200);
});

test("unknown category is a not-found result listing real categories", () => {
  const r = fresh().categoryTotal("rent");
  assert.equal(r.found, false);
  assert.deepEqual(r.knownCategories, ["entertainment", "food", "shopping", "travel", "utilities"]);
});

test("breakdown groups by amount (not record count), sorted, with shopping highest", () => {
  const b = fresh().breakdown();
  assert.deepEqual(b.categories.map((c) => [c.category, c.amount]), [
    ["shopping", 5500], ["entertainment", 2200], ["food", 2200], ["travel", 1800], ["utilities", 1800],
  ]);
  assert.deepEqual(b.highestCategories, ["shopping"]);
  assert.equal(b.categories[0].shareOfSpendingPercent, 40.7);
  assert.equal(b.categories.find((c) => c.category === "food").recordCount, 3);
});

test("ties for highest are all reported", () => {
  const b = createLedger([{ id: 1, category: "a", amount: 5 }, { id: 2, category: "b", amount: 5 }], 100).breakdown();
  assert.deepEqual(b.highestCategories, ["a", "b"]);
});

test("proposed INR 8,000 exceeds the budget by INR 1,500", () => {
  const p = fresh().budgetStatus(8000).proposedPurchase;
  assert.equal(p.fitsWithinBudget, false);
  assert.equal(p.exceedsBudgetBy, 1500);
  assert.equal(p.remainingAfterPurchase, -1500);
});

test("a purchase equal to the remaining budget fits exactly", () => {
  const p = fresh().budgetStatus(6500).proposedPurchase;
  assert.equal(p.fitsWithinBudget, true);
  assert.equal(p.exceedsBudgetBy, 0);
});

test("empty data and an exceeded budget behave sensibly", () => {
  const empty = createLedger([], 1000);
  assert.equal(empty.total().totalSpent, 0);
  assert.deepEqual(empty.breakdown().highestCategories, []);
  const over = createLedger([{ id: 1, category: "x", amount: 1200 }], 1000).budgetStatus();
  assert.equal(over.remaining, -200);
  assert.equal(over.overBudget, true);
});

test("decimal amounts don't drift", () => {
  const l = createLedger([{ id: 1, category: "x", amount: 0.1 }, { id: 2, category: "x", amount: 0.2 }], 1);
  assert.equal(l.total().totalSpent, 0.3);
});

test("addExpense validates and never mutates the starter data", () => {
  const ledger = fresh();
  const added = ledger.addExpense({ category: " Groceries ", amount: 500 });
  assert.deepEqual(added, { id: 11, category: "groceries", amount: 500 });
  assert.equal(ledger.total().totalSpent, 14000);
  assert.equal(starterExpenses.length, 10);
  assert.equal(fresh().total().totalSpent, 13500, "a new ledger starts from the untouched starter data");
  for (const amount of [0, -5, NaN, Infinity, "500", 2_000_000]) {
    assert.throws(() => ledger.addExpense({ category: "food", amount }), /amount/, String(amount));
  }
  assert.throws(() => ledger.addExpense({ category: "123", amount: 5 }), /category/);
});

test("INR formatting uses Indian digit grouping", () => {
  assert.equal(formatINR(13500), "INR 13,500");
  assert.equal(formatINR(150000), "INR 1,50,000");
});
