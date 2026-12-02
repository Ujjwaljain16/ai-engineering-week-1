import { readConfig } from "./config.js";
import { createApp } from "./app.js";
import { createHelpdeskAgent } from "./agent.js";
import { createModel } from "./model.js";

const config = readConfig(["GEMINI_API_KEY", "GEMINI_MODEL"]);
const agent = createHelpdeskAgent(createModel(config));

createApp({ agent }).listen(config.PORT, () => {
  console.log(`University helpdesk agent on http://localhost:${config.PORT} (model ${config.GEMINI_MODEL})`);
});
