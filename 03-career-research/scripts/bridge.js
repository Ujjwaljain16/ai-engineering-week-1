import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

/**
 * Optional, acceptance runs only: when MODEL_BRIDGE_URL is set (an OpenAI-compatible base URL such as the local
 * Claude session bridge), the app's Gemini model is swapped for that endpoint. The app code itself is unchanged.
 * Results are written to separate *-claude-session.md files and labelled with MODEL_LABEL, never as Gemini results.
 */
export const bridgeUrl = process.env.MODEL_BRIDGE_URL;

export async function bridgeModel(options = {}) {
  const { ChatOpenAI } = await import("@langchain/openai");
  const token = readFileSync(join(homedir(), ".claude-companion", "gateway.token"), "utf8").trim();
  return new ChatOpenAI({
    model: "claude-session",
    apiKey: token,
    configuration: { baseURL: bridgeUrl },
    timeout: 900_000,
    maxRetries: 0,
    ...options,
  });
}
