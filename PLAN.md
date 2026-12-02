# Week 1 — build plan

Source brief: `mrinal1224/L-D_AI-Batch-2028-B/assignments/week-1` (README + 01–06), read in full before planning.
Rubric per assignment: core functionality 30, LLM/agent implementation 25, response accuracy 20, validation and error handling 15, code quality and docs 10.

## Goal

Six standalone Express backends, one folder each. Every folder installs and runs on its own and meets every
requirement checkbox and acceptance-test row of its brief, plus the optional bonus.

## Shape of every folder

```
0N-name/
  package.json  .env.example  .gitignore  README.md  requests.http
  src/server.js       reads env, builds the real model/agent, listens
  src/app.js          createApp(deps): routes, validation, error mapping (no network, so it's testable)
  src/...             prompt / data / business logic / tools / agent runner
  test/*.test.js      node:test, fully offline (fake model, fake search)
  scripts/acceptance.js  runs the brief's acceptance table against the real model and writes evidence/
```

`createApp` takes its model/agent as a parameter, so the whole HTTP layer, the tools and the agent loop
can be tested with no keys. Production wiring lives only in `server.js`.

## Cross-cutting behaviour (all six)

- Zod request validation before any paid call → 400 with per-field details. Malformed JSON → 400. Body too large → 413.
- Upstream failure, timeout, agent step-limit, or empty answer → 502 with a generic message (no stack, no provider text).
- Success → 200 `{ "response": "<non-empty string>" }`, nothing else in the body.
- Every response carries an `X-Request-Id` header. Terminal logs use the same id, so a response can be matched to its tool trace.
- User text and web results are wrapped in labelled tags and declared to be data. Tag look-alikes inside user text are neutralised.
- Model name comes from `GEMINI_MODEL`; the server refuses to start if a required env var is missing (names it, never prints values).

## Per assignment — what "done" means

| # | Done when |
|---|---|
| 01 | native `@google/genai`, one client; three tones; policies as separate data; all six acceptance rows pass; invalid tone/blank/non-string → 400 without a model call |
| 02 | `ChatGoogle` + `llm.invoke()`; model returns JSON, which is validated with Zod and rendered into the exact six-line format; injection answer still scored on content; bonus `referenceAnswer` |
| 03 | `createAgent` + `TavilySearch`; code guard: no successful search → 502, never an ungrounded roadmap; URLs in the answer are checked against URLs actually retrieved; bonus `weeksAvailable` |
| 04 | one Zod tool over the starter data; normalised + alias topic matching; not-found lists known topics; multi-topic questions make multiple calls; no Tavily |
| 05 | four read-only tools, all arithmetic in JS and checked against the reference table; budget tool takes an optional proposed amount (INR 8,000 → exceeds by 1,500); bonus `add_expense` with permission enforced in code via request context |
| 06 | three Zod tools + Tavily on one agent; inclusive maxPrice; RAM parsed from strings; out-of-stock never presented as buyable; URL guard; bonus `calculate_bundle` |

## Verification

1. `npm test` in every folder — offline unit + HTTP + agent-loop tests (fake model drives real tools through `createAgent`).
2. `npm run acceptance` in every folder — each row of the brief's acceptance table against the real Gemini/Tavily APIs.
   Writes `evidence/acceptance.md` (request, status, response, tool trace). **Needs real keys.**
3. A manual read of each evidence file against the "expected behaviour" column.

## Order

Shared helpers pattern (written once in 01, then copied) → 01 → 02 → 04 → 05 → 03 → 06 (the two Tavily agents last,
because they reuse the guards built for the custom-tool agents) → root README with rubric map → full test run.
