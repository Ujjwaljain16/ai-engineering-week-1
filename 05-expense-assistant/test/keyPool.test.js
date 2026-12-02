import { test } from "node:test";
import assert from "node:assert/strict";
import { createKeyPool, fetchWithKeyPool, parseKeys, restTimeFor } from "../src/lib/keyPool.js";

const quietLog = { warn() {} };
const request = () => new Request("https://example.test/v1beta/models/m:generateContent", { method: "POST", body: '{"a":1}' });

/** A fake fetch that answers per key and records which key each call used. */
function fakeFetch(statusByKey) {
  const used = [];
  const impl = async (req) => {
    const key = req.headers.get("x-goog-api-key");
    used.push(key);
    assert.equal(await req.text(), '{"a":1}', "every attempt gets the full body");
    const status = statusByKey[key] ?? 200;
    const body = status === 429 ? '{"error":{"details":[{"retryDelay":"7s"}]}}' : "{}";
    return new Response(body, { status });
  };
  return { impl, used };
}

test("parses one or several comma-separated keys, dropping blanks and duplicates", () => {
  assert.deepEqual(parseKeys("k1"), ["k1"]);
  assert.deepEqual(parseKeys(" k1, k2 ,,k1,k3 "), ["k1", "k2", "k3"]);
  assert.throws(() => createKeyPool(parseKeys(" , ")));
});

test("requests rotate across keys", () => {
  const pool = createKeyPool(["a", "b", "c"], { log: quietLog });
  assert.deepEqual([pool.order()[0], pool.order()[0], pool.order()[0], pool.order()[0]], ["a", "b", "c", "a"]);
});

test("a key out of quota is skipped and the same request succeeds on the next key", async () => {
  const pool = createKeyPool(["a", "b"], { log: quietLog });
  const { impl, used } = fakeFetch({ a: 429 });
  const res = await fetchWithKeyPool(pool, request(), impl);
  assert.equal(res.status, 200);
  assert.deepEqual(used, ["a", "b"]);
  // "a" is resting, so it is tried last even when rotation would start with it.
  used.length = 0;
  await fetchWithKeyPool(pool, request(), impl);
  await fetchWithKeyPool(pool, request(), impl);
  assert.deepEqual(used, ["b", "b"]);
});

test("resting keys come back once their rest is over", async () => {
  let t = 0;
  const pool = createKeyPool(["a", "b"], { log: quietLog, now: () => t });
  pool.rest("a", 7000);
  assert.deepEqual(pool.order(), ["b", "a"]);
  t = 7000;
  assert.deepEqual(pool.order(), ["b", "a"]); // rotation's turn for "b"
  assert.deepEqual(pool.order(), ["a", "b"]);
});

test("when every key is out of quota the last 429 is returned for the caller to handle", async () => {
  const pool = createKeyPool(["a", "b"], { log: quietLog });
  const { impl, used } = fakeFetch({ a: 429, b: 429 });
  const res = await fetchWithKeyPool(pool, request(), impl);
  assert.equal(res.status, 429);
  assert.deepEqual(used, ["a", "b"]);
});

test("errors that are not about the key (503 overloaded, 400 bad request) are not retried on other keys", async () => {
  for (const status of [503, 400]) {
    const pool = createKeyPool(["a", "b"], { log: quietLog });
    const { impl, used } = fakeFetch({ a: status });
    assert.equal((await fetchWithKeyPool(pool, request(), impl)).status, status);
    assert.deepEqual(used, ["a"]);
  }
});

test("rest time follows Google's retryDelay; rejected keys rest for an hour", () => {
  assert.equal(restTimeFor(429, '"retryDelay": "41s"'), 41_000);
  assert.equal(restTimeFor(429, "{}"), 60_000);
  assert.equal(restTimeFor(400, '{"reason":"API_KEY_INVALID"}'), 3_600_000);
  assert.equal(restTimeFor(403, ""), 3_600_000);
  assert.equal(restTimeFor(503, ""), null);
  assert.equal(restTimeFor(undefined, "ECONNRESET"), null);
});

test("log lines name the key's position, never the key", async () => {
  const lines = [];
  const pool = createKeyPool(["secret-a", "secret-b"], { log: { warn: (l) => lines.push(l) } });
  await fetchWithKeyPool(pool, request(), fakeFetch({ "secret-a": 429 }).impl);
  assert.equal(lines.length, 1);
  assert.match(lines[0], /key 1 of 2/);
  assert.doesNotMatch(lines[0], /secret/);
});
