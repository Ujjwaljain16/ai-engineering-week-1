import { ChatGoogle } from "@langchain/google";
import { PooledGeminiClient, createKeyPool, parseKeys } from "./lib/keyPool.js";
import { TavilySearch } from "@langchain/tavily";

// No temperature override: Google advises keeping the default on Gemini 3 models (lower values can loop).
/** The one chat model the service uses, created at startup and reused for every request. GEMINI_API_KEY may list several keys, comma-separated. */
export function createModel({ GEMINI_MODEL, GEMINI_API_KEY }) {
  return new ChatGoogle({ model: GEMINI_MODEL, apiClient: new PooledGeminiClient(createKeyPool(parseKeys(GEMINI_API_KEY))), maxRetries: 2 });
}

/** These options shape what is searched; they don't make any result true. */
export function createSearchTool({ TAVILY_API_KEY }) {
  return new TavilySearch({ tavilyApiKey: TAVILY_API_KEY, maxResults: 5, topic: "general", searchDepth: "basic" });
}
