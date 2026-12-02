# Acceptance run: 03 Career Research Assistant: search failure

Run at 2026-12-02T20:27:40.457Z against `POST /career/analyze` with the real model `claude-session (Claude Sonnet 5.5 via the local Serve agent bridge, not Gemini)`.
PASS/FAIL is a mechanical check of a fact; *review* means judge the wording against the expected behaviour.

| # | Scenario | Expected | HTTP | Check | Time |
|---|---|---|---|---|---|
| 1 | Search failure (invalid Tavily key) | Clear error, no invented evidence | 502 | PASS | 33.7s |

## 1. Search failure (invalid Tavily key)

**Expected:** Clear error, no invented evidence

Request body:
```json
{"targetRole":"Backend Developer","currentSkills":["Node.js"],"experienceLevel":"Fresher","location":"India"}
```

Response (HTTP 502):
```json
{
  "error": "Live job-market search failed, so no roadmap was produced: it could not be grounded in current evidence. Please try again later.",
  "requestId": "8b36f9b9"
}
```

Server log for this request:
```text
[8b36f9b9] POST /career/analyze role="Backend Developer" location="India" skills=1 weeks=4
[8b36f9b9] tool call   → tavily_search {"query":"Backend Developer fresher job requirements India 2026"}
[8b36f9b9] tool call   → tavily_search {"query":"Backend Developer skills required India entry level 2026"}
[8b36f9b9] tool call   → tavily_search {"query":"Node.js developer job market demand India 2026"}
[8b36f9b9] tool call   → tavily_search {"query":"database SQL skills backend developer India fresher requirements"}
[8b36f9b9] tool result ← tavily_search (814 ms) {"error":"Error 401: Unauthorized: missing or invalid API key."}
[8b36f9b9] tool result ← tavily_search (825 ms) {"error":"Error 401: Unauthorized: missing or invalid API key."}
[8b36f9b9] tool result ← tavily_search (842 ms) {"error":"Error 401: Unauthorized: missing or invalid API key."}
[8b36f9b9] tool result ← tavily_search (847 ms) {"error":"Error 401: Unauthorized: missing or invalid API key."}
[8b36f9b9] agent done: 4 tool call(s) [tavily_search, tavily_search, tavily_search, tavily_search], answer 729 chars
[8b36f9b9] searches: 4 attempted, 0 succeeded, 0 unique sources
[8b36f9b9] upstream failure: Live job-market search failed, so no roadmap was produced: it could not be grounded in current evidence. Please try again later.
```
