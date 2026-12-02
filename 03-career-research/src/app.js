import * as z from "zod";
import { createBaseApp, finishApp, parseBody, text } from "./lib/http.js";

export const careerRequest = z.object({
  targetRole: text("targetRole", 100),
  currentSkills: z
    .array(text("each skill", 60), {
      error: (i) => (i.input === undefined ? "currentSkills is required (use [] if none)." : "currentSkills must be an array of strings."),
    })
    .max(40, "currentSkills can list at most 40 skills.")
    // "Node.js" and "node.js" are the same skill; keep the first spelling.
    .transform((skills) => skills.filter((s, i) => skills.findIndex((t) => t.toLowerCase() === s.toLowerCase()) === i)),
  experienceLevel: text("experienceLevel", 50),
  location: text("location", 100),
  weeksAvailable: z
    .number({ error: "weeksAvailable must be a whole number from 1 to 12." })
    .int("weeksAvailable must be a whole number from 1 to 12.")
    .min(1, "weeksAvailable must be a whole number from 1 to 12.")
    .max(12, "weeksAvailable must be a whole number from 1 to 12.")
    .default(4),
});

/** @param {{ analyze: (profile: object, requestId: string) => Promise<string>, log?: Console }} deps */
export function createApp({ analyze, log = console }) {
  const app = createBaseApp();

  app.post("/career/analyze", async (req, res) => {
    const profile = parseBody(careerRequest, req, res);
    if (!profile) return;

    log.info(`[${req.id}] POST /career/analyze role="${profile.targetRole}" location="${profile.location}" skills=${profile.currentSkills.length} weeks=${profile.weeksAvailable}`);
    const response = await analyze(profile, req.id);
    res.json({ response });
  });

  return finishApp(app, log);
}
