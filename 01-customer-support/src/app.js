import * as z from "zod";
import { createBaseApp, finishApp, parseBody, text } from "./lib/http.js";
import { TONES } from "./policies.js";
import { SYSTEM_INSTRUCTION, buildUserPrompt } from "./prompt.js";

const toneNames = Object.keys(TONES);

export const replyRequest = z.object({
  customerName: text("customerName", 80),
  complaint: text("complaint", 2000),
  tone: z
    .string({ error: (i) => (i.input === undefined ? "tone is required." : "tone must be a string.") })
    .trim()
    .toLowerCase()
    .pipe(z.enum(toneNames, { error: `tone must be one of: ${toneNames.join(", ")}.` })),
});

/** @param {{ generateReply: Function, log?: Console }} deps */
export function createApp({ generateReply, log = console }) {
  const app = createBaseApp();

  app.post("/support/reply", async (req, res) => {
    const input = parseBody(replyRequest, req, res);
    if (!input) return;

    log.info(`[${req.id}] POST /support/reply tone=${input.tone} complaintChars=${input.complaint.length}`);
    const response = await generateReply({ systemInstruction: SYSTEM_INSTRUCTION, userPrompt: buildUserPrompt(input) });
    res.json({ response });
  });

  return finishApp(app, log);
}
