import * as z from "zod";
import { UpstreamError, createBaseApp, finishApp, parseBody, text } from "./lib/http.js";
import { runAgent } from "./lib/agent.js";

export const chatRequest = z.object({
  prompt: text("prompt", 1000),
  allowChanges: z.boolean({ error: "allowChanges must be true or false." }).optional(),
});

/** @param {{ agent: { invoke: Function }, log?: Console }} deps */
export function createApp({ agent, log = console }) {
  const app = createBaseApp();

  app.post("/expenses/chat", async (req, res) => {
    const input = parseBody(chatRequest, req, res);
    if (!input) return;

    const allowChanges = input.allowChanges === true;
    log.info(`[${req.id}] POST /expenses/chat allowChanges=${allowChanges} "${input.prompt.slice(0, 120)}"`);
    const { answer } = await runAgent({ agent, prompt: input.prompt, requestId: req.id, log, context: { allowChanges } });
    if (!answer) throw new UpstreamError("The assistant returned an empty answer. Please try again.");
    res.json({ response: answer });
  });

  return finishApp(app, log);
}
