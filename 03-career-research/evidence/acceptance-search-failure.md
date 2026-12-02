# Acceptance run: 03 Career Research Assistant: search failure

Run at 2026-12-02T21:04:44.853Z against `POST /career/analyze` with the real model `gemini-3.5-flash-lite`.
PASS/FAIL is a mechanical check of a fact; *review* means judge the wording against the expected behaviour.

| # | Scenario | Expected | HTTP | Check | Time |
|---|---|---|---|---|---|
| 1 | Search failure (invalid Tavily key) | Clear error, no invented evidence | 502 | PASS | 4.5s |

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
  "requestId": "c40e034f"
}
```

Server log for this request:
```text
[c40e034f] POST /career/analyze role="Backend Developer" location="India" skills=1 weeks=4
[c40e034f] tool call   → tavily_search {"query":"backend developer fresher job requirements India 2026"}
[c40e034f] tool result ← tavily_search (245 ms) {"error":"Error 401: Unauthorized: missing or invalid API key."}
[c40e034f] tool call   → tavily_search {"query":"backend developer skills demand India entry level"}
[c40e034f] tool result ← tavily_search (309 ms) {"error":"Error 401: Unauthorized: missing or invalid API key."}
[c40e034f] agent done: 2 tool call(s) [tavily_search, tavily_search], answer 2909 chars
[c40e034f] searches: 2 attempted, 0 succeeded, 0 unique sources
[c40e034f] upstream failure: Live job-market search failed, so no roadmap was produced: it could not be grounded in current evidence. Please try again later.
```
