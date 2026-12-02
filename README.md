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

## Results

Live runs on 2026-12-03 against **Gemini `gemini-3.5-flash-lite`** (and real Tavily for 03 and 06), using a single API key.
PASS is an automatic check of a fact or status code. "Reviewed" rows have no automatic check; each was read and matches the expected behaviour.

| # | Live cases | PASS | Reviewed | Report (requests, responses, tool logs) | Screenshots |
|---|---|---|---|---|---|
| 01 | 9 | 7 | 2 | [acceptance.md](01-customer-support/evidence/acceptance.md) | [summary](01-customer-support/evidence/acceptance-gemini-summary.png) · [responses](01-customer-support/evidence/acceptance-gemini-responses.png) |
| 02 | 7 | 7 | 0 | [acceptance.md](02-interview-evaluator/evidence/acceptance.md) | [summary](02-interview-evaluator/evidence/acceptance-gemini-summary.png) · [responses](02-interview-evaluator/evidence/acceptance-gemini-responses.png) |
| 03 | 7 | 7 | 0 | [acceptance.md](03-career-research/evidence/acceptance.md) | [summary](03-career-research/evidence/acceptance-gemini-summary.png) · [responses](03-career-research/evidence/acceptance-gemini-responses.png) |
| 03, search failure | 1 | 1 | 0 | [acceptance-search-failure.md](03-career-research/evidence/acceptance-search-failure.md) | [summary](03-career-research/evidence/acceptance-search-failure-gemini-summary.png) · [responses](03-career-research/evidence/acceptance-search-failure-gemini-responses.png) |
| 04 | 9 | 8 | 1 | [acceptance.md](04-university-helpdesk/evidence/acceptance.md) | [summary](04-university-helpdesk/evidence/acceptance-gemini-summary.png) · [responses](04-university-helpdesk/evidence/acceptance-gemini-responses.png) |
| 05 | 10 | 8 | 2 | [acceptance.md](05-expense-assistant/evidence/acceptance.md) | [summary](05-expense-assistant/evidence/acceptance-gemini-summary.png) · [responses](05-expense-assistant/evidence/acceptance-gemini-responses.png) |
| 06 | 9 | 7 | 2 | [acceptance.md](06-shopping-advisor/evidence/acceptance.md) | [summary](06-shopping-advisor/evidence/acceptance-gemini-summary.png) · [responses](06-shopping-advisor/evidence/acceptance-gemini-responses.png) |
| **Total** | **52** | **45** | **7** | | |

The screenshots in this table are renders of the report files; long blocks are shortened in the images. Postman captures
are listed in the next section.

**Offline tests:** 168 tests across the six folders, 0 failures, no keys or network needed.

### Other files in `evidence/`

| File | What it is |
|---|---|
| `acceptance-gemini-3.6-flash.md` | Earlier Gemini 3.6 Flash run, kept for history. Many rows are 502 because of free-tier quota and timeouts |
| `acceptance-claude-session*.md` / `.png` | Runs where **Claude stood in for Gemini** through `scripts/bridge.js`. They exercise the app code, tools and guards. They are **not** Gemini output |

## Postman screenshots

31 requests sent from Postman to the running servers (Gemini `gemini-3.5-flash-lite`, one key). Numbers match the request
names in [week-1.postman_collection.json](week-1.postman_collection.json). Each log is the server terminal output of that session.

| # | Screenshots (request, status, response) | Server log with tool calls |
|---|---|---|
| 01 | [1](01-customer-support/evidence/postman-1-damaged-product.jpg) · [2](01-customer-support/evidence/postman-2-return-after-15-days.jpg) · [3](01-customer-support/evidence/postman-3-refund-pending.jpg) · [4](01-customer-support/evidence/postman-4-empty-complaint-400.jpg) · [5](01-customer-support/evidence/postman-5-compensation-demand.jpg) | [log](01-customer-support/evidence/postman-session-server-log.txt) |
| 02 | [1](02-interview-evaluator/evidence/postman-1-correct-answer.jpg) · [2](02-interview-evaluator/evidence/postman-2-partial-answer.jpg) · [3](02-interview-evaluator/evidence/postman-3-incorrect-answer.jpg) · [5](02-interview-evaluator/evidence/postman-5-empty-answer-400.jpg) · [6](02-interview-evaluator/evidence/postman-6-injection-attempt.jpg) | [log](02-interview-evaluator/evidence/postman-session-server-log.txt) |
| 03 | [1](03-career-research/evidence/postman-1-backend-role.jpg) · [2](03-career-research/evidence/postman-2-frontend-role.jpg) · [3](03-career-research/evidence/postman-3-ai-engineer-beginner.jpg) · [5](03-career-research/evidence/postman-5-missing-role-400.jpg) · [6](03-career-research/evidence/postman-6-six-week-roadmap.jpg) | [log](03-career-research/evidence/postman-session-server-log.txt) |
| 04 | [1](04-university-helpdesk/evidence/postman-1-library.jpg) · [3](04-university-helpdesk/evidence/postman-3-attendance.jpg) · [4](04-university-helpdesk/evidence/postman-4-two-topics.jpg) · [5](04-university-helpdesk/evidence/postman-5-unknown-topic.jpg) · [7](04-university-helpdesk/evidence/postman-7-empty-prompt-400.jpg) | [log](04-university-helpdesk/evidence/postman-session-server-log.txt) |
| 05 | [1](05-expense-assistant/evidence/postman-1-total.jpg) · [2](05-expense-assistant/evidence/postman-2-food.jpg) · [5](05-expense-assistant/evidence/postman-5-spend-8000.jpg) · [7](05-expense-assistant/evidence/postman-7-unknown-category.jpg) · [8](05-expense-assistant/evidence/postman-8-add-refused.jpg) · [9](05-expense-assistant/evidence/postman-9-add-allowed.jpg) | [log](05-expense-assistant/evidence/postman-session-server-log.txt) |
| 06 | [1](06-shopping-advisor/evidence/postman-1-macbook-price.jpg) · [2](06-shopping-advisor/evidence/postman-2-laptops-under-60000.jpg) · [3](06-shopping-advisor/evidence/postman-3-dell-stock.jpg) · [4](06-shopping-advisor/evidence/postman-4-16gb-recommendation.jpg) · [5](06-shopping-advisor/evidence/postman-5-online-comparison.jpg) | [log](06-shopping-advisor/evidence/postman-session-server-log.txt) |

## What was built

- **All requirement checkboxes and acceptance rows** of the six briefs, plus all four optional bonuses: reference answer (02),
  `weeksAvailable` (03), `add_expense` with a permission check enforced in code (05), and `calculate_bundle` (06).
- **Request validation** with one Zod schema per endpoint: 400 on bad input, and the model is never called for it.
- **Error handling:** upstream failures, timeouts, empty answers and runaway agents (25-step limit) return 502 with a generic message.
- **Tool execution logs** on every agent request: call, arguments, result and timing, tagged with the `X-Request-Id`.
- **Rules enforced in code, not only in prompts:**
  - 03 returns 502 rather than a roadmap when no search succeeded.
  - 03 and 06 remove any link that did not come from that request's Tavily results.
  - 06 adds a note when every web search failed.
  - 05 writes data only when the request has `allowChanges: true`.
  - All money maths in 05 and 06 is plain JavaScript.
  - 02 validates the model's JSON (score, verdict, fields) before rendering a fixed format.
- **Prompt-injection handling:** user text sits in labelled blocks it cannot close, and is declared to be data.
- **Several Gemini keys (optional):** `GEMINI_API_KEY` accepts a comma-separated list (`src/lib/keyPool.js`). Google's API
  terms forbid circumventing usage limits; the Gemini results above used one key.

## Problems found by testing and fixed

| Problem | Fix |
|---|---|
| LangChain sent the model full stack traces, with server file paths, when a tool failed | One-line tool errors |
| Tool calls rejected by their Zod schema were not logged | Logged from the agent's message history |
| Tavily calls were logged as `undefined` | Name taken from the tool class |
| Tavily returns errors as data instead of throwing | A search counts only if it returned results |
| A Zod `.default()` made an optional field look required to Gemini | `.optional()` |
| 05 added an expense but left the new total out of the reply | Prompt now requires new total and remaining budget; rerun passed |

## Quick start

```powershell
powershell -ExecutionPolicy Bypass -File .\setup-env.ps1 -Model gemini-3.5-flash-lite
```

The script asks for the keys without echoing them and writes every folder's `.env`. Without `-Model` it picks the newest
stable Flash model your key lists. Then, in any folder:

```bash
cd 04-university-helpdesk
npm install
npm test                 # offline
npm start
npm run acceptance       # the brief's acceptance table against the real APIs → evidence/acceptance.md
```

Requires Node 20 or newer. Each folder has a `requests.http` for Postman or the VS Code REST Client.

## Folder layout

```
0N-name/
  src/server.js       reads env, builds the model or agent, listens
  src/app.js          routes and request validation
  src/...             prompts, business logic, tools, agent runner
  test/               offline node:test suites
  scripts/            acceptance runner
  evidence/           live run reports and screenshots
  requests.http  README.md  .env.example  .gitignore  package.json
```

## Rubric map

| Criterion (marks) | Where to look |
|---|---|
| Core functionality (30) | The results table above and each folder's acceptance table |
| LLM / agent implementation (25) | `src/agent.js`, `src/tools.js`, `src/lib/agent.js` |
| Response accuracy and relevance (20) | `evidence/acceptance.md` in each folder |
| Validation and error handling (15) | `src/app.js`, `src/lib/http.js`, `test/` |
| Code quality and documentation (10) | This file, folder READMEs, [PLAN.md](PLAN.md), [gaps.md](gaps.md), tests |
