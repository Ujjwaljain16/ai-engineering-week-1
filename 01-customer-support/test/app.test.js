import { test } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/app.js";
import { UpstreamError } from "../src/lib/http.js";
import { memoryLog, withServer } from "./helpers.js";

const valid = { customerName: "Rahul", complaint: "I received a damaged product yesterday.", tone: "professional" };

function fakeGenerator(reply = "Dear Rahul, damaged products are eligible for replacement after verification.") {
  const calls = [];
  const generateReply = async (input) => {
    calls.push(input);
    if (reply instanceof Error) throw reply;
    return reply;
  };
  return { calls, generateReply };
}

test("valid request returns 200 with only a non-empty response string", async () => {
  const gen = fakeGenerator();
  await withServer(createApp({ ...gen, log: memoryLog() }), async (post) => {
    const res = await post("/support/reply", valid);
    assert.equal(res.status, 200);
    assert.deepEqual(Object.keys(res.body), ["response"]);
    assert.match(res.body.response, /replacement/);
    assert.ok(res.headers.get("x-request-id"));
  });
  assert.equal(gen.calls.length, 1);
  assert.match(gen.calls[0].systemInstruction, /seven days of delivery/);
  assert.match(gen.calls[0].userPrompt, /<customer_complaint>\nI received a damaged product yesterday\.\n<\/customer_complaint>/);
});

test("tone is case-insensitive and its guidance reaches the prompt", async () => {
  const gen = fakeGenerator();
  await withServer(createApp({ ...gen, log: memoryLog() }), async (post) => {
    const res = await post("/support/reply", { ...valid, tone: "  Apologetic " });
    assert.equal(res.status, 200);
  });
  assert.match(gen.calls[0].userPrompt, /Requested tone: apologetic\. Lead with a sincere apology/);
});

const invalidCases = [
  ["empty complaint", { ...valid, complaint: "" }, "complaint"],
  ["whitespace-only complaint", { ...valid, complaint: "   \n " }, "complaint"],
  ["missing customerName", { complaint: valid.complaint, tone: "friendly" }, "customerName"],
  ["numeric customerName", { ...valid, customerName: 42 }, "customerName"],
  ["unsupported tone", { ...valid, tone: "sarcastic" }, "tone"],
  ["missing tone", { customerName: "Rahul", complaint: "x" }, "tone"],
  ["oversized complaint", { ...valid, complaint: "a".repeat(2001) }, "complaint"],
];

for (const [name, body, field] of invalidCases) {
  test(`400 and no model call for ${name}`, async () => {
    const gen = fakeGenerator();
    await withServer(createApp({ ...gen, log: memoryLog() }), async (post) => {
      const res = await post("/support/reply", body);
      assert.equal(res.status, 400);
      assert.ok(res.body.details.some((d) => d.field === field), JSON.stringify(res.body));
    });
    assert.equal(gen.calls.length, 0);
  });
}

test("unsupported tone error lists the allowed tones", async () => {
  await withServer(createApp({ ...fakeGenerator(), log: memoryLog() }), async (post) => {
    const res = await post("/support/reply", { ...valid, tone: "angry" });
    assert.match(res.body.details[0].message, /professional, friendly, apologetic/);
  });
});

test("malformed JSON, non-object body and missing body are 400", async () => {
  const gen = fakeGenerator();
  await withServer(createApp({ ...gen, log: memoryLog() }), async (post) => {
    assert.equal((await post("/support/reply", "{bad json")).status, 400);
    assert.equal((await post("/support/reply", "[1,2]")).status, 400);
    assert.equal((await post("/support/reply", "", {})).status, 400);
  });
  assert.equal(gen.calls.length, 0);
});

test("upstream failure becomes 502 with a generic message", async () => {
  const log = memoryLog();
  const gen = fakeGenerator(new UpstreamError("The AI service could not generate a reply. Please try again.", { cause: new Error("API key not valid") }));
  await withServer(createApp({ ...gen, log }), async (post) => {
    const res = await post("/support/reply", valid);
    assert.equal(res.status, 502);
    assert.equal(res.body.error, "The AI service could not generate a reply. Please try again.");
    assert.ok(!JSON.stringify(res.body).includes("API key"), "provider error text must not leak to the client");
  });
  assert.ok(log.lines.some((l) => l.includes("API key not valid")), "cause is logged server-side");
});

test("unknown route is 404", async () => {
  await withServer(createApp({ ...fakeGenerator(), log: memoryLog() }), async (post) => {
    assert.equal((await post("/support/replies", valid)).status, 404);
  });
});
