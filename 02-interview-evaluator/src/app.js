import * as z from "zod";
import { createBaseApp, finishApp, parseBody, text } from "./lib/http.js";

export const evaluateRequest = z.object({
  topic: text("topic", 100),
  difficulty: text("difficulty", 40),
  question: text("question", 1000),
  candidateAnswer: text("candidateAnswer", 4000),
  referenceAnswer: text("referenceAnswer", 4000).optional(),
});

/** @param {{ evaluate: (input: object, requestId: string) => Promise<string>, log?: Console }} deps */
export function createApp({ evaluate, log = console }) {
  const app = createBaseApp();

  app.post("/interview/evaluate", async (req, res) => {
    const input = parseBody(evaluateRequest, req, res);
    if (!input) return;

    log.info(`[${req.id}] POST /interview/evaluate topic="${input.topic}" difficulty="${input.difficulty}" reference=${Boolean(input.referenceAnswer)}`);
    const response = await evaluate(input, req.id);
    res.json({ response });
  });

  return finishApp(app, log);
}
