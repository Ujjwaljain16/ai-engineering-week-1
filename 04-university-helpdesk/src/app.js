import * as z from "zod";
import { UpstreamError, createBaseApp, finishApp, parseBody, text } from "./lib/http.js";
import { runAgent } from "./lib/agent.js";

export const chatRequest = z.object({ prompt: text("prompt", 1000) });

/** @param {{ agent: { invoke: Function }, log?: Console }} deps */
export function createApp({ agent, log = console }) {
  const app = createBaseApp();

  app.post("/helpdesk/chat", async (req, res) => {
    const input = parseBody(chatRequest, req, res);
    if (!input) return;

    log.info(`[${req.id}] POST /helpdesk/chat "${input.prompt.slice(0, 120)}"`);
    const { answer } = await runAgent({ agent, prompt: input.prompt, requestId: req.id, log });
    if (!answer) throw new UpstreamError("The assistant returned an empty answer. Please try again.");
    res.json({ response: answer });
  });

  return finishApp(app, log);
}
