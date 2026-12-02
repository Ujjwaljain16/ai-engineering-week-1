import { readConfig } from "./config.js";
import { createApp } from "./app.js";
import { createShoppingAgent } from "./agent.js";
import { createShoppingAdvisor } from "./advisor.js";
import { createModel, createSearchTool } from "./model.js";

const config = readConfig(["GEMINI_API_KEY", "GEMINI_MODEL", "TAVILY_API_KEY"]);
const agent = createShoppingAgent(createModel(config), createSearchTool(config));

createApp({ advise: createShoppingAdvisor({ agent }) }).listen(config.PORT, () => {
  console.log(`Shopping advisor on http://localhost:${config.PORT} (model ${config.GEMINI_MODEL})`);
});
