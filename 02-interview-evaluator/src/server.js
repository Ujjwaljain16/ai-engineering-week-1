import { readConfig } from "./config.js";
import { createApp } from "./app.js";
import { createEvaluator } from "./evaluator.js";
import { createModel } from "./model.js";

const config = readConfig(["GEMINI_API_KEY", "GEMINI_MODEL"]);
const evaluate = createEvaluator({ llm: createModel(config) });

createApp({ evaluate }).listen(config.PORT, () => {
  console.log(`Interview evaluator on http://localhost:${config.PORT} (model ${config.GEMINI_MODEL})`);
});
