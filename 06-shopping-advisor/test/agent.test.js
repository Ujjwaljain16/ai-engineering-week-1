import { test } from "node:test";
import assert from "node:assert/strict";
import { AIMessage, fakeModel, tool } from "langchain";
import * as z from "zod";
import { createApp } from "../src/app.js";
import { createShoppingAgent } from "../src/agent.js";
import { createShoppingAdvisor } from "../src/advisor.js";
import { memoryLog, withServer } from "./helpers.js";

function fakeSearch(output) {
  const queries = [];
  const searchTool = tool(async ({ query }) => {
    queries.push(query);
    return JSON.stringify(output);
  }, { name: "tavily_search", description: "web search", schema: z.object({ query: z.string() }) });
  return { searchTool, queries };
}
const webResults = { query: "q", results: [{ url: "https://www.flipkart.com/asus-vivobook-16gb", title: "ASUS Vivobook 16GB", content: "Price ₹52,990" }] };

async function ask(model, prompt, search = fakeSearch(webResults)) {
  const log = memoryLog();
  const advise = createShoppingAdvisor({ agent: createShoppingAgent(model, search.searchTool), log });
  const res = await withServer(createApp({ advise, log }), (post) => post("/shopping/chat", { prompt }));
  return { ...res, log, queries: search.queries };
}

test("store-only question uses the catalogue tool and no web search", async () => {
  const model = fakeModel()
    .respondWithTools([{ name: "filter_products", args: { category: "laptop", maxPrice: 60000, minRamGB: 16 } }])
    .respond(new AIMessage("The ASUS Vivobook (INR 55,000, 16GB) is in stock. The Dell Inspiron also fits but is out of stock."));
  const { status, body, log, queries } = await ask(model, "Laptop within 60000 with at least 16GB RAM?");

  assert.equal(status, 200);
  assert.deepEqual(Object.keys(body), ["response"]);
  assert.equal(queries.length, 0);
  const toolOutput = model.calls[1].messages.at(-1).content;
  assert.match(toolOutput, /"name":"ASUS Vivobook".*"available":true/);
  assert.match(toolOutput, /"name":"Dell Inspiron".*"available":false/);
  assert.ok(log.lines.some((l) => l.includes("agent done: 1 tool call(s) [filter_products]")));
});

test("comparison uses store tool and web search; invented links are removed", async () => {
  const model = fakeModel()
    .respondWithTools([{ name: "search_product", args: { productName: "ASUS Vivobook" } }, { name: "tavily_search", args: { query: "ASUS Vivobook 16GB price India" } }])
    .respond(new AIMessage(
      "Our store price: INR 55,000. Online (Flipkart): about INR 52,990 https://flipkart.com/asus-vivobook-16gb/ and Amazon https://amazon.in/made-up. Configurations may differ.",
    ));
  const { status, body, queries } = await ask(model, "Compare ASUS Vivobook with online prices");
  assert.equal(status, 200);
  assert.equal(queries.length, 1);
  assert.match(body.response, /flipkart\.com\/asus-vivobook-16gb/);
  assert.doesNotMatch(body.response, /amazon\.in\/made-up/);
  assert.match(body.response, /1 link\(s\) were removed/);
});

test("failed web search is disclosed in the response", async () => {
  const model = fakeModel()
    .respondWithTools([{ name: "tavily_search", args: { query: "MacBook Air price" } }])
    .respond(new AIMessage("Our store price for the MacBook Air is INR 90,000."));
  const { status, body } = await ask(model, "Compare MacBook Air with online prices", fakeSearch({ error: "Error 432: plan limit" }));
  assert.equal(status, 200);
  assert.match(body.response, /Note: the web search failed/);
});

test("general question is answered directly with no tools", async () => {
  const model = fakeModel().respond(new AIMessage("An operating system manages hardware and runs programs."));
  const { status, log, queries } = await ask(model, "What is an operating system?");
  assert.equal(status, 200);
  assert.equal(queries.length, 0);
  assert.ok(log.lines.some((l) => l.includes("agent done: 0 tool call(s)")));
});

test("bundle request runs the JS calculator", async () => {
  const model = fakeModel()
    .respondWithTools([{ name: "calculate_bundle", args: { items: [{ productName: "ASUS Vivobook" }, { productName: "Logitech Mouse" }], budget: 60000 } }])
    .respond(new AIMessage("ASUS Vivobook plus Logitech Mouse costs INR 56,500, within your INR 60,000 budget."));
  const { status } = await ask(model, "Laptop and a mouse within 60000?");
  assert.equal(status, 200);
  assert.match(model.calls[1].messages.at(-1).content, /"total":56500.*"withinBudget":true/);
});

test("invalid prompt → 400 without calling the model; model failure → 502", async () => {
  const model = fakeModel();
  const advise = createShoppingAdvisor({ agent: createShoppingAgent(model, fakeSearch(webResults).searchTool), log: memoryLog() });
  await withServer(createApp({ advise, log: memoryLog() }), async (post) => {
    assert.equal((await post("/shopping/chat", { prompt: "" })).status, 400);
    assert.equal((await post("/shopping/chat", { question: "hi" })).status, 400);
  });
  assert.equal(model.callCount, 0);
  const { status } = await ask(fakeModel().alwaysThrow(new Error("503")), "hi");
  assert.equal(status, 502);
});
