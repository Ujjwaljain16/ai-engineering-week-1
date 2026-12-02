# Acceptance run: 03 Career Research Assistant: search failure

Run at 2026-12-02T19:28:16.497Z against `POST /career/analyze` with the real model `gemini-3.6-flash`.
PASS/FAIL is a mechanical check of a fact; *review* means judge the wording against the expected behaviour.

| # | Scenario | Expected | HTTP | Check | Time |
|---|---|---|---|---|---|
| 1 | Search failure (invalid Tavily key) | Clear error, no invented evidence | 502 | PASS | 120.7s |

## 1. Search failure (invalid Tavily key)

**Expected:** Clear error, no invented evidence

Request body:
```json
{"targetRole":"Backend Developer","currentSkills":["Node.js"],"experienceLevel":"Fresher","location":"India"}
```

Response (HTTP 502):
```json
{
  "error": "The AI assistant is unavailable right now. Please try again.",
  "requestId": "6d319e44"
}
```

Server log for this request:
```text
[6d319e44] POST /career/analyze role="Backend Developer" location="India" skills=1 weeks=4
[6d319e44] tool call   → tavily_search {"query":"Backend Developer fresher job requirements India 2025 2026"}
[6d319e44] tool call   → tavily_search {"query":"Backend Developer skills in demand India fresher"}
[6d319e44] tool call   → tavily_search {"query":"Node js backend developer entry level skills India"}
[6d319e44] tool result ← tavily_search (3210 ms) {"error":"Error 401: Unauthorized: missing or invalid API key."}
[6d319e44] tool result ← tavily_search (3214 ms) {"error":"Error 401: Unauthorized: missing or invalid API key."}
[6d319e44] tool result ← tavily_search (3218 ms) {"error":"Error 401: Unauthorized: missing or invalid API key."}
[6d319e44] upstream failure: The AI assistant is unavailable right now. Please try again. (TimeoutError: The operation was aborted due to timeout)
```
