import { readConfig } from "./config.js";
import { createApp } from "./app.js";
import { createExpenseAgent } from "./agent.js";
import { createLedger } from "./ledger.js";
import { monthlyBudget, starterExpenses } from "./data.js";
import { createModel } from "./model.js";

const config = readConfig(["GEMINI_API_KEY", "GEMINI_MODEL"]);
const ledger = createLedger(starterExpenses, monthlyBudget);
const agent = createExpenseAgent(createModel(config), ledger);

createApp({ agent }).listen(config.PORT, () => {
  console.log(`Expense assistant on http://localhost:${config.PORT} (model ${config.GEMINI_MODEL})`);
});
