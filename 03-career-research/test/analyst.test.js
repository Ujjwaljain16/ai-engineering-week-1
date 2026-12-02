import { test } from "node:test";
import assert from "node:assert/strict";
import { AIMessage, fakeModel, tool } from "langchain";
import * as z from "zod";
import { createApp } from "../src/app.js";
import { createCareerAgent } from "../src/agent.js";
import { buildProfilePrompt, createCareerAnalyst } from "../src/analyst.js";
import { memoryLog, withServer } from "./helpers.js";

const profile = { targetRole: "Backend Developer", currentSkills: ["JavaScript", "Node.js", "Express", "MongoDB"], experienceLevel: "Fresher", location: "India" };

/** Stands in for TavilySearch: same tool name, canned output, records queries. */
function fakeSearch(output) {
  const queries = [];
  const searchTool = tool(async ({ query }) => {
    queries.push(query);
    return JSON.stringify(output);
  }, { name: "tavily_search", description: "web search", schema: z.object({ query: z.string() }) });
  return { searchTool, queries };
}
const goodResults = { query: "q", results: [{ url: "https://www.naukri.com/backend-developer-jobs", title: "Backend Developer Jobs in India", content: "Node.js, SQL, Docker, AWS" }] };

async function analyzeOverHttp(model, searchTool, body = profile) {
  const log = memoryLog();
  const agent = createCareerAgent(model, searchTool);
  const app = createApp({ analyze: createCareerAnalyst({ agent, log }), log });
  const res = await withServer(app, (post) => post("/career/analyze", body));
  return { ...res, log };
}

test("searches, answers, keeps the real link and removes an invented one", async () => {
  const { searchTool, queries } = fakeSearch(goodResults);
  const model = fakeModel()
    .respondWithTools([{ name: "tavily_search", args: { query: "backend developer fresher requirements India 2026" } }])
    .respond(new AIMessage("1. Current market requirements: SQL, Docker.\n6. Sources:\nhttps://naukri.com/backend-developer-jobs\nhttps://fake-stats.example/report"));

  const { status, body, log } = await analyzeOverHttp(model, searchTool);

  assert.equal(status, 200);
  assert.deepEqual(Object.keys(body), ["response"]);
  assert.equal(queries.length, 1);
  assert.match(body.response, /https:\/\/naukri\.com\/backend-developer-jobs/);
  assert.doesNotMatch(body.response, /fake-stats/);
  assert.match(body.response, /1 link\(s\) were removed/);
  assert.ok(log.lines.some((l) => l.includes("tool call   → tavily_search")));
  assert.ok(log.lines.some((l) => l.includes("1 attempted, 1 succeeded")));
});

test("when no retrieved link is cited, the retrieved sources are appended", async () => {
  const { searchTool } = fakeSearch(goodResults);
  const model = fakeModel()
    .respondWithTools([{ name: "tavily_search", args: { query: "q" } }])
    .respond(new AIMessage("1. Current market requirements: SQL."));
  const { body } = await analyzeOverHttp(model, searchTool);
  assert.match(body.response, /Sources retrieved during this research:\n- Backend Developer Jobs in India: https:\/\/www\.naukri\.com\/backend-developer-jobs/);
});

test("if the agent skips searching it is asked once to research, then succeeds", async () => {
  const { searchTool, queries } = fakeSearch(goodResults);
  const model = fakeModel()
    .respond(new AIMessage("Here is a roadmap from memory."))
    .respondWithTools([{ name: "tavily_search", args: { query: "q" } }])
    .respond(new AIMessage("Grounded report. https://naukri.com/backend-developer-jobs"));
  const { status, body, log } = await analyzeOverHttp(model, searchTool);
  assert.equal(status, 200);
  assert.equal(queries.length, 1);
  assert.match(body.response, /^Grounded report/);
  assert.match(model.calls[1].messages.at(-1).content, /You have not searched yet/);
  assert.ok(log.lines.some((l) => l.includes("answered without searching")));
});

test("agent that never searches → 502, never an ungrounded roadmap", async () => {
  const { searchTool } = fakeSearch(goodResults);
  const model = fakeModel().respond(new AIMessage("From memory.")).respond(new AIMessage("Still from memory."));
  const { status, body } = await analyzeOverHttp(model, searchTool);
  assert.equal(status, 502);
  assert.match(body.error, /search failed/);
});

test("search failure (Tavily error object) → 502 even though the model wrote an answer", async () => {
  const { searchTool } = fakeSearch({ error: "Error 401: Unauthorized: missing or invalid API key." });
  const model = fakeModel()
    .respondWithTools([{ name: "tavily_search", args: { query: "q" } }])
    .respond(new AIMessage("Requirements are React and Java (source: https://invented.example)."));
  const { status, body } = await analyzeOverHttp(model, searchTool);
  assert.equal(status, 502);
  assert.match(body.error, /no roadmap was produced/);
});

test("profile prompt: skills, beginner case, weeks, date, fenced", () => {
  const p = buildProfilePrompt({ ...profile, weeksAvailable: 6 }, new Date("2026-12-02T10:00:00Z"));
  assert.match(p, /Today's date: 2026-12-02/);
  assert.match(p, /<student_profile>[\s\S]*Current skills: JavaScript, Node\.js, Express, MongoDB[\s\S]*<\/student_profile>/);
  assert.match(p, /6-week roadmap/);
  assert.match(buildProfilePrompt({ ...profile, currentSkills: [], weeksAvailable: 4 }), /none yet \(complete beginner\)/);
});

const neverCalled = () => {
  const model = fakeModel();
  return { model, agent: createCareerAgent(model, fakeSearch(goodResults).searchTool) };
};

for (const [name, body, field] of [
  ["missing targetRole", { ...profile, targetRole: undefined }, "targetRole"],
  ["blank location", { ...profile, location: " " }, "location"],
  ["currentSkills not an array", { ...profile, currentSkills: "JavaScript" }, "currentSkills"],
  ["currentSkills with a number", { ...profile, currentSkills: ["JavaScript", 5] }, "currentSkills.1"],
  ["currentSkills missing", { ...profile, currentSkills: undefined }, "currentSkills"],
  ["weeksAvailable 0", { ...profile, weeksAvailable: 0 }, "weeksAvailable"],
  ["weeksAvailable 2.5", { ...profile, weeksAvailable: 2.5 }, "weeksAvailable"],
  ["weeksAvailable as text", { ...profile, weeksAvailable: "6" }, "weeksAvailable"],
]) {
  test(`400 and no agent call for ${name}`, async () => {
    const { model, agent } = neverCalled();
    await withServer(createApp({ analyze: createCareerAnalyst({ agent, log: memoryLog() }), log: memoryLog() }), async (post) => {
      const res = await post("/career/analyze", body);
      assert.equal(res.status, 400);
      assert.ok(res.body.details.some((d) => d.field === field), JSON.stringify(res.body));
    });
    assert.equal(model.callCount, 0);
  });
}

test("empty skills array is allowed; weeks default to 4; duplicate skills collapse", async () => {
  const seen = [];
  const app = createApp({ analyze: async (p) => { seen.push(p); return "ok"; }, log: memoryLog() });
  await withServer(app, async (post) => {
    assert.equal((await post("/career/analyze", { ...profile, currentSkills: [] })).status, 200);
    assert.equal((await post("/career/analyze", { ...profile, currentSkills: ["Node.js", "node.js", "SQL"] })).status, 200);
  });
  assert.equal(seen[0].weeksAvailable, 4);
  assert.deepEqual(seen[1].currentSkills, ["Node.js", "SQL"]);
});
