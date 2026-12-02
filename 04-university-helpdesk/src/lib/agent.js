import { BaseCallbackHandler } from "@langchain/core/callbacks/base";
import { toolErrorMiddleware } from "langchain";
import { UpstreamError } from "./http.js";

const clip = (s, n) => (s.length > n ? `${s.slice(0, n)}…` : s);
const asText = (content) => (typeof content === "string" ? content : JSON.stringify(content));

/**
 * By default LangChain sends the model the whole stack trace when a tool fails, including server file paths.
 * This sends a short message instead: enough for the model to fix bad arguments, nothing internal.
 */
export const conciseToolErrors = toolErrorMiddleware({
  onError: (err, request) => {
    const message = String(err?.message ?? err).replace(/\n\s*at .*/g, "").trim();
    return `Error: tool "${request.toolCall.name}" could not run with ${JSON.stringify(request.toolCall.args)}. ${clip(message, 400)}`;
  },
});

/** Logs every tool the agent actually executes (custom tools and Tavily alike), tagged with the request id. */
class ToolLogger extends BaseCallbackHandler {
  name = "tool_logger";

  constructor(requestId, log) {
    super({ _awaitHandler: true }); // log lines land before the HTTP response is sent
    this.requestId = requestId;
    this.log = log;
    this.runs = new Map();
  }

  handleToolStart(tool, input, runId, _parentRunId, _tags, _metadata, runName) {
    // Class-based tools such as TavilySearch arrive without a runName; "TavilySearch" → "tavily_search".
    const name = runName ?? String(tool?.id?.at(-1) ?? "tool").replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase();
    this.runs.set(runId, { name, started: Date.now() });
    this.log.info(`[${this.requestId}] tool call   → ${name} ${clip(asText(input), 300)}`);
  }

  handleToolEnd(output, runId) {
    const run = this.runs.get(runId);
    const content = asText(output?.content ?? output);
    this.log.info(`[${this.requestId}] tool result ← ${run?.name} (${Date.now() - run?.started} ms) ${clip(content, 300)}`);
  }
  // Failures are logged from the message record in runAgent: arguments rejected by a tool's
  // Zod schema never reach the callbacks, so this is the only place that sees every failure.
}

/** Tool calls and their results, rebuilt from the agent's message history (the record of what really ran). */
export function toolResults(messages) {
  const calls = new Map();
  const results = [];
  for (const m of messages) {
    if (m.type === "ai") for (const c of m.tool_calls ?? []) calls.set(c.id, c);
    if (m.type === "tool") {
      results.push({ name: m.name, args: calls.get(m.tool_call_id)?.args ?? {}, content: asText(m.content), status: m.status ?? "success" });
    }
  }
  return results;
}

/** The final answer is the last AI message, and only if it is not another tool request. */
export function finalAnswer(messages) {
  const last = messages.at(-1);
  if (!last || last.type !== "ai" || last.tool_calls?.length) return "";
  return (last.text ?? "").trim();
}

/**
 * Runs one agent turn. Returns the final text plus the tool record; never returns raw messages to clients.
 * `history` lets a caller continue a run (for example to ask the agent to search when it skipped searching).
 */
export async function runAgent({ agent, prompt, history, requestId, log, context, recursionLimit = 25, timeoutMs = Number(process.env.REQUEST_TIMEOUT_MS) || 240_000 }) {
  const messages = history ?? [{ role: "user", content: prompt }];
  let result;
  try {
    result = await agent.invoke(
      { messages },
      { callbacks: [new ToolLogger(requestId, log)], recursionLimit, context, signal: AbortSignal.timeout(timeoutMs) },
    );
  } catch (err) {
    const tooManySteps = err?.name === "GraphRecursionError";
    throw new UpstreamError(
      tooManySteps ? "The assistant took too many steps without finishing. Please ask a narrower question." : "The AI assistant is unavailable right now. Please try again.",
      { cause: err },
    );
  }

  const tools = toolResults(result.messages);
  for (const t of tools.filter((t) => t.status === "error")) {
    log.warn(`[${requestId}] tool error  ✗ ${t.name} ${clip(t.content, 300)}`);
  }
  const answer = finalAnswer(result.messages);
  log.info(`[${requestId}] agent done: ${tools.length} tool call(s) [${tools.map((t) => t.name).join(", ") || "none"}], answer ${answer.length} chars`);
  return { answer, tools, messages: result.messages };
}
