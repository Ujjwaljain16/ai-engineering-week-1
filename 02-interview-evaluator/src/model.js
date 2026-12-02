import { ChatGoogle } from "@langchain/google";
import { PooledGeminiClient, createKeyPool, parseKeys } from "./lib/keyPool.js";

/** The one chat model the service uses, created at startup and reused for every request. GEMINI_API_KEY may list several keys, comma-separated. */
export function createModel({ GEMINI_MODEL, GEMINI_API_KEY }) {
  return new ChatGoogle({
    model: GEMINI_MODEL,
    apiClient: new PooledGeminiClient(createKeyPool(parseKeys(GEMINI_API_KEY))),
    // No temperature override: Google advises keeping the default on Gemini 3 models (lower values can loop).
    // Grading consistency comes from the explicit rubric and the score/verdict validation instead.
    responseMimeType: "application/json",
    maxRetries: 2,
  });
}
