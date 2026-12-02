import { UpstreamError } from "./lib/http.js";
import { runAgent } from "./lib/agent.js";
import { keepOnlyRetrievedLinks, searchEvidence } from "./lib/sources.js";

/** Runs the shopping agent, then checks its links against what Tavily really returned. */
export function createShoppingAdvisor({ agent, log = console }) {
  return async function advise(prompt, requestId = "-") {
    const run = await runAgent({ agent, prompt, requestId, log });
    if (!run.answer) throw new UpstreamError("The assistant returned an empty answer. Please try again.");

    const evidence = searchEvidence(run.tools);
    const { text, removed } = keepOnlyRetrievedLinks(run.answer, evidence.sources);
    let response = text;

    if (removed.length) {
      log.warn(`[${requestId}] removed ${removed.length} link(s) not found in search results: ${removed.join(" ")}`);
      response += `\n\nNote: ${removed.length} link(s) were removed because they did not come from this search.`;
    }
    if (evidence.attempted > 0 && evidence.succeeded === 0) {
      log.warn(`[${requestId}] all ${evidence.attempted} web search(es) failed`);
      response += "\n\nNote: the web search failed, so no external prices could be verified. Store details come from our catalogue.";
    }
    return response;
  };
}
