import { mkdirSync, writeFileSync } from "node:fs";
import { request } from "node:http";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// An agent request makes several model calls, and free-tier keys allow only a few per minute, so cases are spaced
// out. Override with ACCEPTANCE_GAP_MS (for example 2000 on a paid key).
const GAP_BETWEEN_CASES_MS = Number(process.env.ACCEPTANCE_GAP_MS) || 15_000;

/** A log that prints as usual and also keeps every "[requestId] ..." line, so evidence can show each request's trace. */
export function recordingLog() {
  const byId = new Map();
  const record = (method) => (...args) => {
    console[method](...args);
    const line = args.map((a) => (typeof a === "string" ? a : a?.stack ?? JSON.stringify(a))).join(" ");
    const id = line.match(/^\[([0-9a-f]{8})\]/)?.[1];
    if (id) byId.set(id, [...(byId.get(id) ?? []), line]);
  };
  return { info: record("log"), warn: record("warn"), error: record("error"), linesFor: (id) => byId.get(id) ?? [] };
}

/**
 * Sends each acceptance case to the real app over HTTP and writes evidence/acceptance.md.
 * A case may carry `check(status, body)` returning true/false for facts that can be checked mechanically;
 * everything else is marked for human review against the "expected" column.
 */
export async function runCases({ title, app, log, path, cases: allCases, outFile = "acceptance.md" }) {
  // ACCEPTANCE_ONLY=5,10 reruns just those rows (for example after a timeout) into a separate *-rerun.md,
  // so the full report is not overwritten.
  const only = (process.env.ACCEPTANCE_ONLY ?? "").split(",").map(Number).filter(Boolean);
  const cases = allCases.map((c, i) => ({ ...c, n: i + 1 })).filter((c) => !only.length || only.includes(c.n));
  // Runs through MODEL_BRIDGE_URL are not Gemini runs: keep them in their own files.
  if (process.env.MODEL_BRIDGE_URL) outFile = outFile.replace(/\.md$/, "-claude-session.md");
  if (only.length) outFile = outFile.replace(/\.md$/, "-rerun.md");
  const server = app.listen(0);
  // Node cuts requests off at 5 minutes by default; a slow model answering an agent question can take longer.
  server.requestTimeout = 0;
  await new Promise((r) => server.once("listening", r));
  const port = server.address().port;
  const results = [];

  try {
    for (const [i, c] of cases.entries()) {
      if (i > 0) await new Promise((r) => setTimeout(r, GAP_BETWEEN_CASES_MS));
      console.log(`\n=== ${c.n}/${allCases.length}: ${c.scenario}`);
      const requestText = typeof c.request === "string" ? c.request : JSON.stringify(c.request);
      const started = Date.now();
      const res = await post(port, path, requestText);
      const response = res.json;
      const id = res.headers["x-request-id"];
      const verdict = c.check ? (c.check(res.status, response) ? "PASS" : "FAIL") : "review";
      results.push({ ...c, requestText, status: res.status, response, ms: Date.now() - started, trace: log.linesFor(id), verdict });
      console.log(`--> HTTP ${res.status} [${verdict}]`);
    }
  } finally {
    server.close();
  }

  const out = resolve(dirname(fileURLToPath(import.meta.url)), "..", "evidence", outFile);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, render(title, path, results));
  const failed = results.filter((r) => r.verdict === "FAIL").length;
  console.log(`\nWrote ${out}: ${results.length} cases, ${failed} failed automatic checks.`);
  if (failed) process.exitCode = 1;
}

/** POST with no client-side time limit (fetch gives up waiting for response headers after 5 minutes). */
function post(port, path, body) {
  return new Promise((resolvePost, reject) => {
    const req = request({ host: "localhost", port, path, method: "POST", headers: { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(body) } }, (res) => {
      let text = "";
      res.setEncoding("utf8");
      res.on("data", (chunk) => (text += chunk));
      res.on("end", () => {
        let json = null;
        try { json = JSON.parse(text); } catch {}
        resolvePost({ status: res.statusCode, headers: res.headers, json });
      });
    });
    req.on("error", reject);
    req.end(body);
  });
}

function render(title, path, results) {
  const cell = (s) => String(s).replaceAll("|", "\\|");
  const out = [
    `# Acceptance run: ${title}`,
    "",
    `Run at ${new Date().toISOString()} against \`POST ${path}\` with the real model \`${process.env.MODEL_BRIDGE_URL ? (process.env.MODEL_LABEL ?? "claude-session") : process.env.GEMINI_MODEL}\`.`,
    "PASS/FAIL is a mechanical check of a fact; *review* means judge the wording against the expected behaviour.",
    "",
    "| # | Scenario | Expected | HTTP | Check | Time |",
    "|---|---|---|---|---|---|",
    ...results.map((r) =>
      `| ${r.n} | ${cell(r.scenario)} | ${cell(r.expected)} | ${r.status} | ${r.verdict} | ${(r.ms / 1000).toFixed(1)}s |`),
    "",
  ];
  results.forEach((r) => {
    out.push(
      `## ${r.n}. ${r.scenario}`,
      "",
      `**Expected:** ${r.expected}`,
      "",
      "Request body:",
      "```json",
      r.requestText,
      "```",
      "",
      `Response (HTTP ${r.status}):`,
      "```json",
      JSON.stringify(r.response, null, 2),
      "```",
      "",
    );
    if (r.trace.length) out.push("Server log for this request:", "```text", ...r.trace, "```", "");
  });
  return out.join("\n");
}
