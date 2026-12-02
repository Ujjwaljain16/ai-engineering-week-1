import * as z from "zod";
import { createBaseApp, finishApp, parseBody, text } from "./lib/http.js";

export const chatRequest = z.object({ prompt: text("prompt", 1000) });

/** @param {{ advise: (prompt: string, requestId: string) => Promise<string>, log?: Console }} deps */
export function createApp({ advise, log = console }) {
  const app = createBaseApp();

  app.post("/shopping/chat", async (req, res) => {
    const input = parseBody(chatRequest, req, res);
    if (!input) return;

    log.info(`[${req.id}] POST /shopping/chat "${input.prompt.slice(0, 120)}"`);
    res.json({ response: await advise(input.prompt, req.id) });
  });

  return finishApp(app, log);
}
