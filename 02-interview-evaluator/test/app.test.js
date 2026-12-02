import { test } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/app.js";
import { UpstreamError } from "../src/lib/http.js";
import { memoryLog, withServer } from "./helpers.js";

const valid = {
  topic: "JavaScript",
  difficulty: "beginner",
  question: "What is a closure in JavaScript?",
  candidateAnswer: "A closure is when a function is inside another function.",
};

function fakeEvaluate(result = "Score: 4/10\nVerdict: Partially correct") {
  const calls = [];
  return {
    calls,
    evaluate: async (input) => {
      calls.push(input);
      if (result instanceof Error) throw result;
      return result;
    },
  };
}

test("200 with only the response field", async () => {
  const ev = fakeEvaluate();
  await withServer(createApp({ ...ev, log: memoryLog() }), async (post) => {
    const res = await post("/interview/evaluate", { ...valid, topic: "  JavaScript  " });
    assert.equal(res.status, 200);
    assert.deepEqual(res.body, { response: "Score: 4/10\nVerdict: Partially correct" });
  });
  assert.equal(ev.calls[0].topic, "JavaScript", "fields are trimmed before evaluation");
});

test("optional referenceAnswer is passed through", async () => {
  const ev = fakeEvaluate();
  await withServer(createApp({ ...ev, log: memoryLog() }), async (post) => {
    assert.equal((await post("/interview/evaluate", { ...valid, referenceAnswer: "Lexical scope retained." })).status, 200);
  });
  assert.equal(ev.calls[0].referenceAnswer, "Lexical scope retained.");
});

for (const [name, body, field] of [
  ["empty answer", { ...valid, candidateAnswer: "" }, "candidateAnswer"],
  ["whitespace answer", { ...valid, candidateAnswer: "  \t " }, "candidateAnswer"],
  ["missing topic", { ...valid, topic: undefined }, "topic"],
  ["numeric difficulty", { ...valid, difficulty: 3 }, "difficulty"],
  ["array question", { ...valid, question: ["a"] }, "question"],
  ["blank referenceAnswer", { ...valid, referenceAnswer: " " }, "referenceAnswer"],
]) {
  test(`400 and no evaluation for ${name}`, async () => {
    const ev = fakeEvaluate();
    await withServer(createApp({ ...ev, log: memoryLog() }), async (post) => {
      const res = await post("/interview/evaluate", body);
      assert.equal(res.status, 400);
      assert.ok(res.body.details.some((d) => d.field === field), JSON.stringify(res.body));
    });
    assert.equal(ev.calls.length, 0);
  });
}

test("upstream failure → 502", async () => {
  const ev = fakeEvaluate(new UpstreamError("The AI evaluator is unavailable right now. Please try again."));
  await withServer(createApp({ ...ev, log: memoryLog() }), async (post) => {
    const res = await post("/interview/evaluate", valid);
    assert.equal(res.status, 502);
    assert.match(res.body.error, /unavailable/);
  });
});
