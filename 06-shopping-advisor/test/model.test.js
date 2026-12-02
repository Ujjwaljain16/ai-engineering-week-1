import { test } from "node:test";
import assert from "node:assert/strict";
import { ChatGoogle } from "@langchain/google";
import { PooledGeminiClient, createKeyPool } from "../src/lib/keyPool.js";
import { createModel } from "../src/model.js";

const geminiReply = (text) =>
  new Response(JSON.stringify({ candidates: [{ content: { role: "model", parts: [{ text }] }, finishReason: "STOP" }] }), {
    status: 200,
    headers: { "content-type": "application/json" },
  });

test("ChatGoogle sends its requests through the key pool and moves past a key out of quota", async () => {
  const used = [];
  const fakeFetch = async (req) => {
    const key = req.headers.get("x-goog-api-key");
    used.push(key);
    assert.match(req.url, /generativelanguage\.googleapis\.com/);
    return key === "k1" ? new Response('{"error":{"code":429}}', { status: 429 }) : geminiReply("hello");
  };
  const pool = createKeyPool(["k1", "k2"], { log: { warn() {} } });
  const model = new ChatGoogle({ model: "gemini-test", apiClient: new PooledGeminiClient(pool, fakeFetch), maxRetries: 0 });

  const answer = await model.invoke("hi");
  assert.equal(answer.text, "hello");
  assert.deepEqual(used, ["k1", "k2"]);
});

test("createModel accepts a comma-separated key list", () => {
  const model = createModel({ GEMINI_MODEL: "gemini-test", GEMINI_API_KEY: "k1, k2" });
  assert.equal(model.apiClient.pool.size, 2);
});
