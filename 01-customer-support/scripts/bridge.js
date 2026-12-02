import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

/**
 * Optional, acceptance runs only: when MODEL_BRIDGE_URL is set (an OpenAI-compatible base URL such as the local
 * Claude session bridge), replies come from that endpoint instead of Gemini. The app code itself is unchanged:
 * this client has the same models.generateContent shape the reply generator already accepts.
 * Results are written to separate *-claude-session.md files and labelled with MODEL_LABEL, never as Gemini results.
 */
export const bridgeUrl = process.env.MODEL_BRIDGE_URL;

export function bridgeClient() {
  const token = readFileSync(join(homedir(), ".claude-companion", "gateway.token"), "utf8").trim();
  return {
    models: {
      async generateContent({ contents, config }) {
        const res = await fetch(`${bridgeUrl}/chat/completions`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            model: "claude-session",
            messages: [
              { role: "system", content: config.systemInstruction },
              { role: "user", content: contents },
            ],
          }),
          signal: config.abortSignal,
        });
        if (!res.ok) throw Object.assign(new Error(`Bridge returned HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`), { status: res.status });
        const body = await res.json();
        return { text: body.choices?.[0]?.message?.content ?? undefined };
      },
    },
  };
}
