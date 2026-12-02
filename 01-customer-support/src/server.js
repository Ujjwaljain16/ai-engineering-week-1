import { readConfig } from "./config.js";
import { createApp } from "./app.js";
import { createReplyGenerator } from "./gemini.js";

const config = readConfig(["GEMINI_API_KEY", "GEMINI_MODEL"]);
const generateReply = createReplyGenerator({ apiKey: config.GEMINI_API_KEY, model: config.GEMINI_MODEL });

createApp({ generateReply }).listen(config.PORT, () => {
  console.log(`Customer support assistant on http://localhost:${config.PORT} (model ${config.GEMINI_MODEL})`);
});
