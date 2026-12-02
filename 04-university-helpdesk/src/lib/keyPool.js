/**
 * Several Gemini API keys behind one client. GEMINI_API_KEY may hold one key or a comma-separated list.
 * Requests rotate across the keys; a key that hits its quota (429) or is rejected rests for a while and the
 * same request is retried on the next key. Keys are never logged, only their position in the list.
 */

const QUOTA_REST_MS = 60_000;
const BAD_KEY_REST_MS = 60 * 60_000;
const KEY_HEADER = "x-goog-api-key";

export function parseKeys(value) {
  return [...new Set(String(value ?? "").split(",").map((k) => k.trim()).filter(Boolean))];
}

export function createKeyPool(keys, { log = console, now = Date.now } = {}) {
  if (!keys.length) throw new Error("No Gemini API key given.");
  const restUntil = keys.map(() => 0);
  let next = 0;

  return {
    size: keys.length,

    /** Every key in the order this request should try them: the next in rotation first, resting keys last. */
    order() {
      const start = next;
      next = (next + 1) % keys.length;
      const t = now();
      const rotated = keys.map((_, i) => (start + i) % keys.length);
      return [...rotated.filter((i) => restUntil[i] <= t), ...rotated.filter((i) => restUntil[i] > t)].map((i) => keys[i]);
    },

    rest(key, ms) {
      const i = keys.indexOf(key);
      restUntil[i] = now() + ms;
      log.warn(`Gemini key ${i + 1} of ${keys.length} rejected or out of quota; resting it ${Math.round(ms / 1000)} s and trying the next key.`);
    },
  };
}

/**
 * How long to rest a key after this failure, or null when the failure has nothing to do with the key
 * (for example a 503 when the model is overloaded, which another key would not fix).
 */
export function restTimeFor(status, body = "") {
  if (status === 429) {
    // Google says when the quota frees up, e.g. "retryDelay": "41s".
    const delay = /"retryDelay"\s*:\s*"(\d+(?:\.\d+)?)s"/.exec(body);
    return delay ? Math.max(1000, Math.ceil(Number(delay[1]) * 1000)) : QUOTA_REST_MS;
  }
  if (status === 401 || status === 403 || /API_KEY_INVALID|API key not valid/i.test(body)) return BAD_KEY_REST_MS;
  return null;
}

/**
 * Sends one request, trying each key until one is accepted. If every key fails, the last response is returned
 * so the caller's normal error handling (and retries) still apply.
 */
export async function fetchWithKeyPool(pool, request, fetchImpl = fetch) {
  let response;
  for (const key of pool.order()) {
    const attempt = request.clone();
    attempt.headers.set(KEY_HEADER, key);
    response = await fetchImpl(attempt);
    if (response.ok) return response;
    const rest = restTimeFor(response.status, await response.clone().text());
    if (rest === null) return response;
    pool.rest(key, rest);
  }
  return response;
}

/** The API client shape ChatGoogle (@langchain/google) expects, sending every request through the key pool. */
export class PooledGeminiClient {
  constructor(pool, fetchImpl = fetch) {
    this.pool = pool;
    this.fetchImpl = fetchImpl;
  }

  hasApiKey() {
    return true;
  }

  async getProjectId() {
    return "unknown-project-id";
  }

  fetch(request) {
    return fetchWithKeyPool(this.pool, request, this.fetchImpl);
  }
}
