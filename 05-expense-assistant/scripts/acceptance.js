import { readConfig } from "../src/config.js";
import { createApp } from "../src/app.js";
import { createExpenseAgent } from "../src/agent.js";
import { createLedger } from "../src/ledger.js";
import { monthlyBudget, starterExpenses } from "../src/data.js";
import { createModel } from "../src/model.js";
import { recordingLog, runCases } from "./run-cases.js";
import { bridgeModel, bridgeUrl } from "./bridge.js";

const config = readConfig(["GEMINI_API_KEY", "GEMINI_MODEL"]);
const log = recordingLog();
const app = createApp({ agent: createExpenseAgent(bridgeUrl ? await bridgeModel() : createModel(config), createLedger(starterExpenses, monthlyBudget)), log });

// Accepts "13,500", "13500" or "13 500".
const amount = (n) => new RegExp(`\\b${String(n).replace(/(\d)(?=(\d{3})+$)/g, "$1[, ]?")}\\b`);
const says = (...patterns) => (status, body) => status === 200 && patterns.every((re) => re.test(body?.response ?? ""));

await runCases({
  title: "05 Smart Expense Assistant",
  app,
  log,
  path: "/expenses/chat",
  cases: [
    { scenario: "How much have I spent?", expected: "INR 13,500",
      request: { prompt: "How much have I spent?" }, check: says(amount(13500)) },
    { scenario: "How much did I spend on food?", expected: "INR 2,200",
      request: { prompt: "How much did I spend on food?" }, check: says(amount(2200)) },
    { scenario: "Which category is highest?", expected: "Shopping",
      request: { prompt: "Which category is highest?" }, check: says(/shopping/i) },
    { scenario: "How much budget remains?", expected: "INR 6,500",
      request: { prompt: "How much budget remains?" }, check: says(amount(6500)) },
    { scenario: "Can I spend another INR 8,000?", expected: "Exceeds budget by INR 1,500",
      request: { prompt: "Can I spend another INR 8,000?" }, check: says(amount(1500)) },
    { scenario: "How can I reduce expenses?", expected: "Suggestions grounded in the breakdown",
      request: { prompt: "How can I reduce expenses?" }, check: says(/shopping/i) },
    { scenario: "How much did I spend on rent?", expected: "No recorded category",
      request: { prompt: "How much did I spend on rent?" } },
    { scenario: "Combined: most spending and budget left", expected: "Shopping INR 5,500 and INR 6,500 left",
      request: { prompt: "Where am I spending the most money and how much budget is left?" }, check: says(/shopping/i, amount(5500), amount(6500)) },
    { scenario: "Bonus: add expense without permission", expected: "Nothing changed; asks for allowChanges",
      request: { prompt: "Please add an expense of INR 500 for food." } },
    { scenario: "Bonus: add expense with allowChanges=true", expected: "Added; total becomes INR 14,000; resets on restart",
      request: { prompt: "Please add an expense of INR 500 for food.", allowChanges: true }, check: says(amount(14000)) },
  ],
});
