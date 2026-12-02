# Decision log

Each entry: what was decided, why, and what was rejected. Newest at the bottom.

### D1 — Six fully standalone folders, helpers copied rather than shared
A grader may `cd` into one folder and `npm install`. A shared `../shared` module would resolve its imports from the
wrong `node_modules` and break that. The cost is ~60 lines of helpers repeated per folder. Rejected: npm workspaces
(adds install steps the brief doesn't mention).

### D2 — Package versions checked on npm, not from memory (2026-12-02)
langchain 1.6.9, @langchain/core 1.5.1, @langchain/google 0.2.18 (`ChatGoogle`), @langchain/tavily 1.2.1,
@google/genai 3.6.1, zod 4.6.7, express 5.3.0, dotenv 18.0.10, Node 22. Express 5 forwards async errors to the
error handler, so there are no try/catch wrappers around every route.

### D3 — One key name: `GEMINI_API_KEY`, passed explicitly
`ChatGoogle` reads `GOOGLE_API_KEY` by default while `@google/genai` reads `GEMINI_API_KEY`. Passing the key
explicitly from one variable avoids a confusing "works in 01, fails in 02" setup.

### D4 — `GEMINI_MODEL` is required, no default in code
The brief says "use the model identifier configured in your environment". `.env.example` suggests one, but the
code refuses to start without it, so it never silently runs on a model nobody chose.

### D5 — `createApp(deps)` dependency injection
Routes get the model/agent as a parameter. This lets tests prove "invalid input never reaches the model"
(the fake model counts its calls) and run the whole agent loop offline. Rejected: module-level singletons that
tests would have to monkey-patch.

### D6 — Zod for request bodies too, not only tool schemas
The course already uses Zod. One schema per endpoint gives trimmed strings, length caps and readable
per-field 400 errors. Length caps (for example 4,000 characters for an answer) bound the cost of a single request.

### D7 — Offline tests use LangChain's own `fakeModel()`
It plugs into the real `createAgent`, so tests exercise real tool execution, Zod argument validation, the
tool-error path and final-message extraction. It does not test Gemini's judgement; the acceptance script does that.

### D8 — Tool-execution logging through a LangChain callback handler
`handleToolStart/End/Error` fires for custom tools and for Tavily alike, with timing, tagged with the request id.
One mechanism instead of a `console.log` inside each tool plus a special case for Tavily.

### D9 — Tavily failures detected from output, not exceptions
Probe (2026-12-02): `TavilySearch` with a bad key *returns* `{ "error": "Error 401 ..." }` and does not throw.
A search counts as successful only when its output parses to a non-empty `results` array.

### D10 — 03: no successful search → HTTP 502, not a best-effort roadmap
The brief: "research current requirements before making market claims" and "disclose search failure". A
roadmap written without evidence is exactly what it forbids, and a model can't be trusted to always disclose.
So the server checks the trace: if the agent skipped search, it is asked once more; if no search succeeded, the
client gets a clear 502 ("live job-market search failed; no ungrounded roadmap was produced").

### D11 — URL guard for 03 and 06
After the agent answers, every URL in the text is compared with the URLs that appeared in actual Tavily results
in that request. Unverified URLs are removed and a note says so. In 03, if no retrieved URL is cited, the
retrieved sources are appended. "Do not fabricate links" is then enforced by code, not only requested in the prompt.

### D12 — 02: the model returns JSON, which is validated and then rendered as the six-line text
Still a plain `llm.invoke()` as required (no `withStructuredOutput`, which a grader might not count as invoke).
Zod enforces an integer score 0–10, a verdict from a fixed list and non-empty fields; one retry on bad JSON, then
502. This guarantees the response format no matter how the model phrases things.

Gemini's JSON mode (`responseMimeType: "application/json"`) is switched on in `ChatGoogle`, but `responseSchema`
is deliberately not used: converting a Zod schema into Gemini's schema dialect could reject every call, and that can't be
tested without a key. Zod validation after the call gives the same guarantee. A score/verdict mismatch (for example
"Correct" with 2/10) also counts as invalid and triggers the retry. A "Misconceptions" line is added to the brief's
example format because the brief asks to "identify misconceptions" and to "explain the misunderstanding" for wrong answers.

### D13 — 02: `difficulty` is any non-empty string (≤ 40 chars), not an enum
The brief only says "non-empty". An enum could reject a valid grader input such as "easy".

### D14 — 05: the budget tool takes an optional `proposedAmount`
The guide explicitly allows this. "Can I spend another INR 8,000?" is then answered by JS arithmetic
(exceeds by INR 1,500), never by the model.

### D15 — 05 bonus: write permission comes from the request, enforced inside the tool
Request body `{ "prompt": "...", "allowChanges": true }`. The value is passed as agent `context` (probe confirmed
it reaches the tool). Without it `add_expense` returns `authorization_required` and writes nothing, whatever the
model "decides". Data lives in an in-memory copy of the starter array, which is never mutated, and resets on restart.

### D16 — 06: products without a RAM field are excluded only when `minRamGB` is given
Accessories have no RAM. "Laptop and accessories within 60,000" must still list accessories; "≥ 16 GB" must not.
RAM strings are parsed with `/^(\d+)\s*GB$/i`.

### D17 — 06: `filter_products` returns out-of-stock items, flagged `available: false`
The acceptance test "laptops ≤ 60,000 → Lenovo, ASUS and Dell; disclose stock" needs Dell listed. The prompt
and the `available` flag stop it being recommended as purchasable.

### D18 — Agent step limit
`recursionLimit: 25` per invoke. A runaway tool loop becomes a 502 instead of a hung request and a large bill.

### D19 — No commits made by the assistant
The repo is initialised but nothing is committed until the owner asks (machine-wide rule).

### D20 — Short tool errors to the model; failures logged from the message record
Found in testing (2026-12-02): when a tool fails, LangChain by default sends the model the full stack trace, including
this server's file paths. `toolErrorMiddleware` now replaces that with one line (the tool name, the arguments and the Zod issue),
which is enough for the model to correct itself. Also found: arguments rejected by a tool's Zod schema fire no
callbacks, so D8's logger cannot see them. Tool failures are therefore logged from the agent's message history,
which records every call. Successful calls are still logged live by the callback handler, with timings.

### D21 — 04: alias table + whole-word phrase matching in the lookup
The model usually sends a canonical topic, but "exams", "CGPA" or "library opening hours" must also resolve. Matching
uses whole words, so "fee" does not match "coffee". Not-found results list the topics that do exist, so the model can retry
or say the information is unavailable. The system prompt names the topics but never contains the policies; a test
enforces this, so the agent cannot skip the tool.

### D22 — Tool names in logs for class-based tools
Found in a real run (2026-12-02): `TavilySearch` reaches the callback with no `runName`, so logs showed "undefined".
The logger now falls back to the serialized class id converted to snake_case (`TavilySearch` → `tavily_search`), which
matches the tool's real name. Checked against the real Tavily tool.

### D23 — 06: search failure is disclosed, not a 502
Unlike 03, most 06 questions don't need the web at all, and store facts stay valid when Tavily is down. So if every
web search in a request failed, the answer is still returned with a fixed note appended by code: "the web search
failed, so no external prices could be verified". The model is never trusted to make this disclosure on its own.

### D24 — 06: name lookup accepts partial names but refuses to guess between several
"macbook" → MacBook Air and "the dell inspiron laptop" → Dell Inspiron. A query that matches several products returns
`ambiguous` with the candidates, and the prompt tells the agent to ask which one. `calculate_bundle` (bonus) reports
unknown items separately rather than silently leaving them out of the total.

### D25 — 05 and 06 money is computed only in JS; 05 counts in paise
The 05 ledger adds integer paise, so decimal amounts added through `add_expense` cannot drift (0.1 + 0.2 = 0.3).
Indian digit grouping (`INR 1,50,000`) comes from `Intl.NumberFormat("en-IN")`.

### D26 — Optional tool fields use `.optional()`, never `.default()`
Found by printing the declarations `@langchain/google` sends to Gemini (2026-12-02): Zod's `.default(1)` on
`calculate_bundle`'s `quantity` was declared as a **required** field. It is now `.optional()`, and the default of 1 lives in
`calculateBundle()`. Also seen in that output: `.positive()` becomes `exclusiveMinimum`, which the converter drops, so
Gemini is not told amounts must be above 0. The Zod check still runs when the tool executes, and its one-line error
(D20) tells the model what to fix.

### D28 — Model: newest stable Gemini Flash, chosen from the live model list (2026-12-02)
The Gemini docs list Gemini 3.8 Flash as the newest stable model (`gemini-3.8-flash`), but older doc pages disagree.
Gemini 3.1 Pro is still preview-only. So `setup-env.ps1` asks Google which models the key can use and picks the
highest exact `gemini-<version>-flash` id: previews, `-lite` and `-image` are skipped, and versions sort numerically, so 3.10 beats 3.8.
`.env.example` shows `gemini-3.8-flash`. Flash over Pro: it is the newest stable line, it is cheap enough for
agent loops that make several calls per request, and the free tier covers it. `-Model <id>` pins a model by hand.
Rejected: hard-coding an id from memory (the original `gemini-2.5-flash` default was already two generations old).

**Update, same day: live runs use `gemini-3.6-flash`.** The key's live list confirmed 3.8, 3.7, 3.6 and 3.5 Flash as
available, but the first live run on 3.8 Flash got "high demand" errors and then "quota exceeded". A one-call-per-model probe then got
503 UNAVAILABLE from 3.8 Flash, while 3.6 Flash and 2.5 Flash answered normally. The owner chose 3.6 Flash, a stable model
that works today, over waiting. `setup-env.ps1 -Model gemini-3.8-flash` switches back. The same run showed two weaknesses,
both fixed: the server log cut errors at 300 characters, which hid the quota details (now 800), and the runner's 2.5 s gap
between cases was too short for a free-tier key when each agent request makes several calls (now 15 s, `ACCEPTANCE_GAP_MS` to override).

### D29 — No temperature overrides
Google's Gemini 3 guide says to keep the default temperature, because lower values can cause looping or worse
reasoning. From 3.6 on, temperature is ignored. The earlier 0 to 0.3 settings are removed everywhere. Consistency
comes from prompts and from code checks instead: 02's score/verdict validation, and JS-only arithmetic in 05 and 06.

### D27 — Evidence is generated, never hand-written
README log samples for 04 and 05 were captured from real offline runs (real tools and server, scripted model). The 03 and
06 samples need live Tavily, so they are labelled as format examples. The only source of real-model evidence is
`npm run acceptance`, which writes the request, status, response and that request's server log. An acceptance run
made with a deliberately invalid key, used to test the runner itself, was deleted so it can't be mistaken for evidence.

### D30 — Several Gemini keys behind one client (owner's decision)
`GEMINI_API_KEY` accepts a comma-separated list, and `PooledGeminiClient` rotates requests across the keys, resting a key
after a 429 or rejection. Owner's decision, made to get past the free tier's 20 requests per day per model. Risk recorded:
Google's API terms (section 2(d)) forbid circumventing usage limits, and Google has restricted projects for it.
Enabling billing on a single key avoids that risk.

### D31 — A stand-in model bridge for acceptance runs only
`scripts/bridge.js` swaps the Gemini model for an OpenAI-compatible local endpoint (Claude Sonnet) when `MODEL_BRIDGE_URL`
is set, so the tools, guards and evidence pipeline could be exercised while Gemini quota was exhausted. App code is untouched.
The results go only to `*-claude-session.md/.png`, and each one names the model in its header. They are not Gemini evidence.
