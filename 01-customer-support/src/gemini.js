import { GoogleGenAI } from "@google/genai";
import { UpstreamError } from "./lib/http.js";
import { createKeyPool, parseKeys, restTimeFor } from "./lib/keyPool.js";

/** One reusable client per key; a call that hits a key's quota moves on to the next key. */
function pooledGenerateContent(keys, createClient, log) {
  const pool = createKeyPool(keys, { log });
  const clients = new Map(keys.map((key) => [key, createClient(key)]));
  return async (request) => {
    let lastError;
    for (const key of pool.order()) {
      try {
        return await clients.get(key).models.generateContent(request);
      } catch (err) {
        // The SDK's ApiError carries the HTTP status, and Google's JSON error body in its message.
        const rest = restTimeFor(err?.status, String(err?.message ?? ""));
        if (rest === null) throw err;
        pool.rest(key, rest);
        lastError = err;
      }
    }
    throw lastError;
  };
}

/**
 * Builds the reply generator around reusable GoogleGenAI clients, created once at startup, not per request.
 * `apiKey` may be one key or a comma-separated list.
 */
export function createReplyGenerator({
  apiKey,
  model,
  timeoutMs = Number(process.env.REQUEST_TIMEOUT_MS) || 120_000,
  client,
  createClient = (key) => new GoogleGenAI({ apiKey: key }),
  log = console,
}) {
  const generateContent = client ? (request) => client.models.generateContent(request) : pooledGenerateContent(parseKeys(apiKey), createClient, log);

  return async function generateReply({ systemInstruction, userPrompt }) {
    let result;
    try {
      result = await generateContent({
        model,
        contents: userPrompt,
        config: {
          systemInstruction,
          // No temperature override: Google advises keeping the default on Gemini 3 models (lower values can loop).
          abortSignal: AbortSignal.timeout(timeoutMs),
        },
      });
    } catch (err) {
      throw new UpstreamError("The AI service could not generate a reply. Please try again.", { cause: err });
    }
    // .text is undefined when the answer was blocked or cut off before any text.
    const reply = result.text?.trim();
    if (!reply) {
      const reason = result.candidates?.[0]?.finishReason ?? "no text";
      throw new UpstreamError("The AI service returned an empty reply. Please try again.", { cause: new Error(reason) });
    }
    return reply;
  };
}
