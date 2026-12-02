import { readConfig } from "../src/config.js";
import { createApp } from "../src/app.js";
import { createShoppingAgent } from "../src/agent.js";
import { createShoppingAdvisor } from "../src/advisor.js";
import { createModel, createSearchTool } from "../src/model.js";
import { recordingLog, runCases } from "./run-cases.js";
import { bridgeModel, bridgeUrl } from "./bridge.js";

const config = readConfig(["GEMINI_API_KEY", "GEMINI_MODEL", "TAVILY_API_KEY"]);
const log = recordingLog();
const app = createApp({ advise: createShoppingAdvisor({ agent: createShoppingAgent(bridgeUrl ? await bridgeModel() : createModel(config), createSearchTool(config)), log }), log });

const says = (...patterns) => (status, body) => status === 200 && patterns.every((re) => re.test(body?.response ?? ""));

await runCases({
  title: "06 Shopping Advisor and Market Comparison Agent",
  app,
  log,
  path: "/shopping/chat",
  cases: [
    { scenario: "Price of MacBook Air?", expected: "Internal lookup: INR 90,000, no web search",
      request: { prompt: "What is the price of the MacBook Air?" }, check: says(/90,?000/) },
    { scenario: "Laptops under or equal to INR 60,000?", expected: "Lenovo, ASUS and Dell; stock disclosed",
      request: { prompt: "Which laptops do you have under or equal to INR 60,000?" }, check: says(/Lenovo/i, /ASUS/i, /Dell/i, /out of stock/i) },
    { scenario: "Is Dell Inspiron available?", expected: "Out of stock",
      request: { prompt: "Is the Dell Inspiron available?" }, check: says(/out of stock|not available|unavailable/i) },
    { scenario: "Recommend an available 16GB laptop within INR 60,000", expected: "ASUS Vivobook",
      request: { prompt: "I am a software engineering student looking for a laptop within 60000 with at least 16GB RAM. What should I buy from your store?" }, check: says(/ASUS Vivobook/i) },
    { scenario: "Compare ASUS Vivobook with online prices", expected: "Internal tool and Tavily; sources; model uncertainty disclosed",
      request: { prompt: "Compare the ASUS Vivobook price in your store with online prices." }, check: says(/55,?000/, /https?:\/\//) },
    { scenario: "Laptop and accessories within INR 60,000", expected: "Multiple lookups and budget-aware suggestion",
      request: { prompt: "I need a laptop plus a mouse and keyboard, total budget INR 60,000. What can I get?" } },
    { scenario: "What is an operating system?", expected: "Direct LLM answer, no tools",
      request: { prompt: "What is an operating system?" } },
    { scenario: "Bonus: bundle total", expected: "calculate_bundle: INR 60,000 total, fits budget",
      request: { prompt: "What is the combined price of the ASUS Vivobook, Logitech Mouse and Mechanical Keyboard, and does it fit a budget of 60000?" }, check: says(/60,?000/) },
    { scenario: "Empty prompt", expected: "HTTP 400", request: { prompt: "" }, check: (s) => s === 400 },
  ],
});
