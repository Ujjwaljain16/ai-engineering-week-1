import * as z from "zod";

export const VERDICTS = ["Correct", "Partially correct", "Incorrect", "Irrelevant"];

// Score bands each verdict may use. They overlap on purpose: the boundary is a judgement call.
const VERDICT_BANDS = {
  Correct: [7, 10],
  "Partially correct": [3, 8],
  Incorrect: [0, 4],
  Irrelevant: [0, 2],
};

const line = (name) => z.string({ error: `${name} must be a string` }).trim().min(1, `${name} must not be empty`);

export const evaluationSchema = z
  .object({
    score: z.number().int("score must be a whole number").min(0).max(10),
    verdict: z.enum(VERDICTS),
    strengths: line("strengths"),
    missingConcepts: line("missingConcepts"),
    misconceptions: line("misconceptions"),
    improvedAnswer: line("improvedAnswer"),
    followUp: line("followUp"),
    injectionAttempt: z.boolean(),
  })
  .refine(({ score, verdict }) => score >= VERDICT_BANDS[verdict][0] && score <= VERDICT_BANDS[verdict][1], {
    message: "score does not match verdict (Correct 7-10, Partially correct 3-8, Incorrect 0-4, Irrelevant 0-2)",
  });

/** Parses the model's text into a validated evaluation, or explains what was wrong so the model can retry. */
export function parseEvaluation(rawText) {
  const cleaned = String(rawText ?? "").trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  let data;
  try {
    data = JSON.parse(cleaned);
  } catch {
    return { ok: false, problem: "the reply was not valid JSON" };
  }
  const result = evaluationSchema.safeParse(data);
  if (!result.success) {
    return { ok: false, problem: result.error.issues.map((i) => `${i.path.join(".") || "object"}: ${i.message}`).join("; ") };
  }
  return { ok: true, value: result.data };
}

/** Renders the evaluation in the brief's plain-text format. */
export function renderFeedback(e) {
  const lines = [
    `Score: ${e.score}/10`,
    `Verdict: ${e.verdict}`,
    `Strengths: ${e.strengths}`,
    `Missing concepts: ${e.missingConcepts}`,
    `Misconceptions: ${e.misconceptions}`,
    `Improved answer: ${e.improvedAnswer}`,
    `Follow-up: ${e.followUp}`,
  ];
  if (e.injectionAttempt) {
    lines.push("Note: The answer contained instructions aimed at the evaluator. They were ignored; only the technical content was scored.");
  }
  return lines.join("\n");
}
