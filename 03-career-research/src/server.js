import { readConfig } from "./config.js";
import { createApp } from "./app.js";
import { createCareerAgent } from "./agent.js";
import { createCareerAnalyst } from "./analyst.js";
import { createModel, createSearchTool } from "./model.js";

const config = readConfig(["GEMINI_API_KEY", "GEMINI_MODEL", "TAVILY_API_KEY"]);
const agent = createCareerAgent(createModel(config), createSearchTool(config));

createApp({ analyze: createCareerAnalyst({ agent }) }).listen(config.PORT, () => {
  console.log(`Career research assistant on http://localhost:${config.PORT} (model ${config.GEMINI_MODEL})`);
});
