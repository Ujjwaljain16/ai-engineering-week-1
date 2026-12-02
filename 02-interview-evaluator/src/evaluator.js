import { HumanMessage, SystemMessage } from "langchain";
import { UpstreamError } from "./lib/http.js";
import { parseEvaluation, renderFeedback } from "./evaluation.js";
import { SYSTEM_PROMPT, buildUserPrompt } from "./prompt.js";

const MAX_ATTEMPTS = 2;

/**
 * Wraps a LangChain chat model (created once at startup) in an evaluate(input) function.
 * The model's JSON is validated; one corrective retry is allowed before giving up with a 502.
 */
export function createEvaluator({ llm, log = console, timeoutMs = Number(process.env.REQUEST_TIMEOUT_MS) || 90_000 }) {
  return async function evaluate(input, requestId = "-") {
    const messages = [new SystemMessage(SYSTEM_PROMPT), new HumanMessage(buildUserPrompt(input))];
    let problem = "";

    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      let reply;
      try {
        reply = await llm.invoke(messages, { signal: AbortSignal.timeout(timeoutMs) });
      } catch (err) {
        throw new UpstreamError("The AI evaluator is unavailable right now. Please try again.", { cause: err });
      }

      const parsed = parseEvaluation(reply.text);
      if (parsed.ok) {
        log.info(`[${requestId}] evaluation accepted on attempt ${attempt}: score=${parsed.value.score} verdict="${parsed.value.verdict}" injection=${parsed.value.injectionAttempt}`);
        return renderFeedback(parsed.value);
      }
      problem = parsed.problem;
      log.warn(`[${requestId}] attempt ${attempt} rejected: ${problem}`);
      messages.push(reply, new HumanMessage(`That reply was invalid (${problem}). Reply again with only the corrected JSON object.`));
    }

    throw new UpstreamError("The AI evaluator returned an unusable answer. Please try again.", { cause: new Error(problem) });
  };
}
