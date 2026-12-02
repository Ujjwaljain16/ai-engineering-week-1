# AI Engineering — Week 1 Assignments

Six standalone Express backends, from a single SDK call up to a multi-tool agent with web research.
Each folder installs, runs and tests on its own.

| # | Assignment | Endpoint | Built with | Port |
|---|---|---|---|---|
| 01 | [Customer Support Assistant](01-customer-support/) | `POST /support/reply` | `@google/genai` (native SDK) | 3001 |
| 02 | [Interview Feedback System](02-interview-evaluator/) | `POST /interview/evaluate` | LangChain `ChatGoogle` + `llm.invoke()` | 3002 |
| 03 | [Career Research Assistant](03-career-research/) | `POST /career/analyze` | `createAgent` + `TavilySearch` | 3003 |
| 04 | [University Helpdesk Agent](04-university-helpdesk/) | `POST /helpdesk/chat` | `createAgent` + 1 custom Zod tool | 3004 |
| 05 | [Smart Expense Assistant](05-expense-assistant/) | `POST /expenses/chat` | `createAgent` + 4 (+1 bonus) custom tools | 3005 |
| 06 | [Shopping Advisor](06-shopping-advisor/) | `POST /shopping/chat` | `createAgent` + 3 (+1 bonus) custom tools + Tavily | 3006 |

All four optional bonuses are implemented: reference answer (02), `weeksAvailable` (03), `add_expense` with a
permission check enforced in code (05), and `calculate_bundle` (06).

## Quick start

Set up every folder's `.env` at once. The script asks for the keys without echoing them, and picks the newest
**stable** Gemini Flash model your key can use from Google's live model list:

```powershell
powershell -ExecutionPolicy Bypass -File .\setup-env.ps1
```

Then, in any folder:

```bash
cd 04-university-helpdesk
npm install
npm test                 # offline, no keys needed
npm start
npm run acceptance       # the brief's acceptance table against the real APIs → evidence/acceptance.md
```

Requires Node 20 or newer. Each folder has a `requests.http` with at least seven requests for Postman or the VS Code REST Client.

## Shared behaviour

| Rule from the brief | How it is met |
|---|---|
| Validate before calling the model; 400 on bad input | One Zod schema per endpoint. Trimmed strings, length caps and per-field messages. Tests prove the model is **never called** for invalid input |
| 502 for failed upstream calls or empty answers | Upstream errors are mapped to 502 with a generic message; provider error text goes only to the server log |
| 200 with a non-empty `response` string, nothing else | Tests assert the body is exactly `{ "response": ... }` |
| Don't expose tool calls | Only the final AI message's text is returned; the tool record stays in the server log |
| User text and web results are data | User fields are wrapped in labelled blocks they cannot close; prompts state they are data; web text is "untrusted" |
| Model from the environment | `GEMINI_MODEL` is required; the server refuses to start without it and says which variable is missing (never its value) |
| Keys never committed | `.env` is git-ignored everywhere; only `.env.example` placeholders are tracked |

Extras that make the agents dependable:
- **Tool execution log** on every agent request: each call, its arguments, its result and timing, tagged with the
  same request id that is returned in the `X-Request-Id` response header.
- **Link check (03, 06):** any URL in an answer that did not come from that request's Tavily results is removed.
- **Research check (03):** if no search succeeded, the API refuses (502) rather than return an ungrounded roadmap.
- **Clean tool errors:** the model gets a one-line error, not LangChain's default stack trace with server file paths.
- **Step limit** of 25 per agent run, so a looping agent becomes a 502, not a hung request.
- **Deterministic money (05, 06):** every total, difference and budget check is JavaScript, tested against the brief's reference values.

## Keys, model and evidence

- **Several Gemini keys:** `GEMINI_API_KEY` can hold one key or a comma-separated list (`src/lib/keyPool.js`). Requests
  rotate across the keys. A key that hits a 429 or is rejected rests for a while, and the request moves to the next key.
  Keys are never logged, only their position in the list. Note that Google's API terms forbid circumventing usage limits.
- **Which evidence is which:** in each folder's `evidence/`,
  - `acceptance.md` holds runs against **Gemini** (`gemini-3.6-flash`). Rows that hit Google's free-tier daily quota show as 502.
  - `acceptance-claude-session.*` (`.md` and `.png`) were produced with **Claude Sonnet standing in for Gemini**, through an
    OpenAI-compatible local bridge (`scripts/bridge.js`). They are used only when `MODEL_BRIDGE_URL` is set. Every one of
    these files says so in its header. They show how the app code, tools and guards behave, **not** how Gemini answers.
- The app code always uses Gemini; the bridge exists only inside the acceptance scripts.

## Rubric map

| Criterion (marks) | Where to look |
|---|---|
| Core functionality (30) | Each folder's acceptance table in its README; `npm run acceptance` → `evidence/acceptance.md` |
| LLM / agent implementation (25) | `src/agent.js` (tools, `createAgent`, prompts), `src/lib/agent.js` (run, tool log, final-text extraction) |
| Response accuracy and relevance (20) | `evidence/acceptance.md`: automatic PASS/FAIL checks on facts plus the full responses for review |
| Validation and error handling (15) | `src/app.js` schemas, `src/lib/http.js` error mapping, `test/*` (400/502/404/413 cases) |
| Code quality and documentation (10) | Folder READMEs, [decisions.md](decisions.md), [gaps.md](gaps.md), [PLAN.md](PLAN.md), offline test suites |

## Tests

`npm test` in each folder runs `node:test` suites with no network or keys. LangChain's `fakeModel()` drives the **real**
`createAgent` loop, so tool execution, Zod argument validation, error handling and final-answer extraction are all
exercised. What the offline tests cannot judge is Gemini's own wording and tool choice; `npm run acceptance` covers that.

## Project notes

- [PLAN.md](PLAN.md): what "done" means for each assignment and how it is verified.
- [decisions.md](decisions.md): every design decision, the reason for it, and what was rejected.
- [gaps.md](gaps.md): what is not yet verified and what closes it.
