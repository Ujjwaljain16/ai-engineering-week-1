# 03 — AI Career Research Assistant

Researches current job requirements with Tavily, compares them with a student's skills, and writes a roadmap.
Built with LangChain `createAgent()`, `ChatGoogle` and `TavilySearch`.

## Setup and run

```bash
npm install
cp .env.example .env        # GEMINI_API_KEY, GEMINI_MODEL, TAVILY_API_KEY
npm start                   # http://localhost:3003
npm test                    # offline tests (fake model + fake search), no keys needed
npm run acceptance          # real Gemini + Tavily → evidence/acceptance.md and evidence/acceptance-search-failure.md
```

## Endpoint

`POST /career/analyze`

| Field | Type | Rules |
|---|---|---|
| `targetRole` | string | required, 1–100 characters |
| `currentSkills` | string[] | required array (may be `[]`), up to 40 non-empty strings; case-insensitive duplicates removed |
| `experienceLevel` | string | required, 1–50 characters |
| `location` | string | required, 1–100 characters |
| `weeksAvailable` | integer | optional (bonus), 1–12, default 4 |

HTTP 200 returns `{ "response": "..." }` with six numbered sections: current market requirements, existing strengths,
skill gaps and priorities, an N-week roadmap, project recommendations, and the source URLs retrieved by search.

| Status | When |
|---|---|
| 400 | missing/blank field, `currentSkills` not an array of strings, bad `weeksAvailable`, malformed JSON |
| 502 | Gemini failed, **or no web search succeeded** (no roadmap is produced without evidence), or empty answer |

## How it works

```
validate → profile in a <student_profile> block (data, not instructions)
        → createAgent(ChatGoogle, [TavilySearch]) runs: model ⇄ tavily_search … → final text
        → CODE GUARDS on the agent's real message history:
            1. no search attempted?    → ask the agent once more to research; still none → 502
            2. no search succeeded?    → 502 "Live job-market search failed …" (Tavily errors are detected
                                         from its { "error": … } output, because it does not throw)
            3. every URL in the answer must be one Tavily actually returned → others are removed, with a note
            4. no retrieved URL cited? → the retrieved sources are appended
        → { response }
```

Why the guards: the brief says "do not fabricate links" and "disclose search failure". A prompt can ask for that, but
only code can guarantee it. The model can still choose not to search, which the brief itself warns about; guard 1 handles that.

Prompt design (`src/agent.js`): research before any market claim; 2–4 searches that combine role, level, location and year;
treat results as untrusted; describe findings as "the postings found commonly ask for", not as market statistics;
keep evidence separate from recommendations; pace the plan for the level, starting from fundamentals when the skill list is empty.

Tavily settings: `maxResults: 5`, `topic: "general"`, `searchDepth: "basic"`. These shape the search; they don't make results true.

## Tool execution logs

Each request's terminal output shows the real calls. **Format example only; the values are illustrative, not from a real run:**

```
[a1b2c3d4] POST /career/analyze role="Backend Developer" location="India" skills=4 weeks=4
[a1b2c3d4] tool call   → tavily_search {"query":"backend developer fresher job requirements India 2026"}
[a1b2c3d4] tool result ← tavily_search (812 ms) {"query":"...","results":[{"url":"https://...
[a1b2c3d4] agent done: 3 tool call(s) [tavily_search, tavily_search, tavily_search], answer 2961 chars
[a1b2c3d4] searches: 3 attempted, 3 succeeded, 14 unique sources
```

Real runs, with each request's log, are recorded in `evidence/` by `npm run acceptance`.

## Acceptance tests

| Scenario | Expected |
|---|---|
| Frontend role, React skills | Frontend-specific roadmap |
| Backend role, Node.js skills | Backend-specific roadmap |
| AI Engineer, no AI skills | Beginner-friendly plan |
| Different location (Berlin) | Location-relevant research |
| Search failure (invalid Tavily key) | HTTP 502 with a clear message, no invented evidence |
| Missing target role | HTTP 400 |
| Bonus: `weeksAvailable: 6` | Six-week roadmap |

## Layout

```
src/server.js        env + model + Tavily + listen
src/model.js         ChatGoogle and TavilySearch factories
src/agent.js         createAgent + research instructions
src/analyst.js       profile prompt, guards, link check
src/app.js           route + request schema
src/lib/agent.js     runAgent, tool-call logging, concise tool errors
src/lib/sources.js   search success detection and the link check
```
