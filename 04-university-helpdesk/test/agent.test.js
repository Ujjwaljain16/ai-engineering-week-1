import { test } from "node:test";
import assert from "node:assert/strict";
import { AIMessage, fakeModel } from "langchain";
import { createApp } from "../src/app.js";
import { createHelpdeskAgent, SYSTEM_PROMPT } from "../src/agent.js";
import { universityInformation } from "../src/data.js";
import { memoryLog, withServer } from "./helpers.js";

const TOOL = "get_university_information";

async function ask(model, prompt) {
  const log = memoryLog();
  const app = createApp({ agent: createHelpdeskAgent(model), log });
  const res = await withServer(app, (post) => post("/helpdesk/chat", { prompt }));
  return { ...res, log };
}

test("multi-topic question: both tools run, data reaches the model, only final text is returned", async () => {
  const model = fakeModel()
    .respondWithTools([{ name: TOOL, args: { topic: "examination" } }, { name: TOOL, args: { topic: "fees" } }])
    .respond(new AIMessage("End-term exams begin on December 15 and fees are due by December 5."));

  const { status, body, log } = await ask(model, "When are exams and fees due?");

  assert.equal(status, 200);
  assert.deepEqual(body, { response: "End-term exams begin on December 15 and fees are due by December 5." });

  const toolMessages = model.calls[1].messages.filter((m) => m.type === "tool").map((m) => m.content).join(" ");
  assert.match(toolMessages, /December 15/);
  assert.match(toolMessages, /December 5/);

  const calls = log.lines.filter((l) => l.includes(`tool call   → ${TOOL}`));
  assert.equal(calls.length, 2, "both executions are logged");
  assert.ok(log.lines.some((l) => l.includes("agent done: 2 tool call(s)")));
});

test("unknown topic: the tool's not-found result reaches the model", async () => {
  const model = fakeModel()
    .respondWithTools([{ name: TOOL, args: { topic: "hostel wifi" } }])
    .respond(new AIMessage("The helpdesk has no information about the hostel Wi-Fi password."));
  const { status } = await ask(model, "What is the hostel Wi-Fi password?");
  assert.equal(status, 200);
  assert.match(model.calls[1].messages.at(-1).content, /"found":false/);
});

test("bad tool arguments come back to the model as an error, not a crash", async () => {
  const model = fakeModel()
    .respondWithTools([{ name: TOOL, args: { topic: 7 } }])
    .respond(new AIMessage("Sorry, could you rephrase?"));
  const { status, log } = await ask(model, "library?");
  assert.equal(status, 200);
  const errorMessage = model.calls[1].messages.at(-1);
  assert.equal(errorMessage.status, "error");
  assert.match(errorMessage.content, /expected string, received number/, "the model is told what to fix");
  assert.doesNotMatch(errorMessage.content, /node_modules|\bat async\b/, "no stack trace or server paths go to the model");
  assert.ok(log.lines.some((l) => l.includes("tool error  ✗ get_university_information")));
});

test("empty final answer → 502", async () => {
  const { status, body } = await ask(fakeModel().respond(new AIMessage("")), "library hours?");
  assert.equal(status, 502);
  assert.match(body.error, /empty answer/);
});

test("model failure → 502 without provider details", async () => {
  const { status, body } = await ask(fakeModel().alwaysThrow(new Error("API key not valid")), "library hours?");
  assert.equal(status, 502);
  assert.doesNotMatch(JSON.stringify(body), /API key/);
});

test("runaway tool loop is stopped → 502", async () => {
  const model = fakeModel();
  for (let i = 0; i < 40; i++) model.respondWithTools([{ name: TOOL, args: { topic: "library" } }]);
  const { status, body } = await ask(model, "loop");
  assert.equal(status, 502);
  assert.match(body.error, /too many steps/);
});

test("invalid prompt → 400 and the model is never called", async () => {
  const model = fakeModel();
  const app = createApp({ agent: createHelpdeskAgent(model), log: memoryLog() });
  await withServer(app, async (post) => {
    assert.equal((await post("/helpdesk/chat", { prompt: "" })).status, 400);
    assert.equal((await post("/helpdesk/chat", { prompt: 5 })).status, 400);
    assert.equal((await post("/helpdesk/chat", {})).status, 400);
    assert.equal((await post("/helpdesk/chat", { prompt: "x".repeat(1001) })).status, 400);
  });
  assert.equal(model.callCount, 0);
});

test("system prompt names the topics but does not contain the policies", () => {
  for (const { topic, information } of universityInformation) {
    assert.ok(SYSTEM_PROMPT.includes(topic));
    assert.ok(!SYSTEM_PROMPT.includes(information), `policy for ${topic} leaked into the prompt`);
  }
});
