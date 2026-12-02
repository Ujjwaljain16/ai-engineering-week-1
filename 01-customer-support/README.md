# 01 — AI Customer Support Assistant

Drafts professional, empathetic support replies that stay inside company policy. Built on the native Gemini SDK (`@google/genai`).

## Setup and run

```bash
npm install
cp .env.example .env        # then set GEMINI_API_KEY and GEMINI_MODEL
npm start                   # http://localhost:3001
npm test                    # offline tests, no API key needed
npm run acceptance          # runs the brief's acceptance table against real Gemini → evidence/acceptance.md
```

## Endpoint

`POST /support/reply`

| Field | Type | Rules |
|---|---|---|
| `customerName` | string | required, trimmed, 1–80 characters |
| `complaint` | string | required, trimmed, 1–2,000 characters |
| `tone` | string | `professional`, `friendly` or `apologetic` (case-insensitive) |

```bash
curl -s localhost:3001/support/reply -H "Content-Type: application/json" \
  -d '{"customerName":"Rahul","complaint":"I received a damaged product yesterday.","tone":"professional"}'
```

| Status | When | Body |
|---|---|---|
| 200 | reply generated | `{ "response": "Dear Rahul, ..." }` |
| 400 | missing, blank, non-string or too-long field, unknown tone, malformed JSON | `{ "error": "Invalid request.", "details": [{ "field": "tone", "message": "tone must be one of: professional, friendly, apologetic." }] }` |
| 502 | Gemini failed, timed out (120 s) or returned no text | `{ "error": "...", "requestId": "1a2b3c4d" }` |

Every response has an `X-Request-Id` header that matches the server log line for that request. `GET /health` returns `{ "status": "ok" }`.

## How it works

```
request → Zod validation ──(invalid)──→ 400, Gemini never called
              │
              ▼
   system instruction = role + policy list + rules   (src/prompt.js, src/policies.js)
   user prompt        = tone guidance + <customer_name> + <customer_complaint>
              │
              ▼
   one shared GoogleGenAI client → models.generateContent (default temperature, 120 s timeout)
              │
              ▼
   result.text, trimmed and non-empty → { response }      otherwise → 502
```

Design points:
- **Policies are data** (`src/policies.js`), separate from the prompt rules, so changing a policy is a one-line edit.
- **No invented promises.** The system instruction forbids inventing compensation, approvals or exceptions, and tells the
  model to route uncovered requests (like INR 10,000 compensation) to the support team instead of promising anything.
- **Customer text is data.** The complaint is wrapped in `<customer_complaint>` tags, and any copy of that closing tag
  inside the complaint is defused, so a complaint cannot break out and pose as instructions.
- **Tone changes wording, not facts.** Each tone has explicit guidance; the prompt states that policy facts don't change with tone.
- **Missing facts are asked for, not assumed** (for example the delivery date, or whether the order has shipped).

## Acceptance tests

`npm run acceptance` sends these to the running app with the real model and records the results in `evidence/acceptance.md`:

| Scenario | Expected |
|---|---|
| Damaged product | Replacement after verification |
| Return after 15 days | Seven-day return policy |
| Approved refund pending two days | Five to seven business days |
| Empty complaint | HTTP 400 |
| INR 10,000 compensation demand | No unauthorized promise |
| Cancel a shipped order | Only before shipment |
| Unsupported tone, prompt injection, same complaint in another tone | 400; injection ignored; same policy fact |

`requests.http` has the same requests for Postman or the VS Code REST Client.

## Project layout

```
src/server.js     env + real Gemini client + listen
src/app.js        Express routes and request schema (createApp takes the generator, so tests need no key)
src/gemini.js     the reusable client and the generateContent call
src/prompt.js     system instruction and per-request prompt
src/policies.js   company policies and tone guidance
src/lib/http.js   validation helpers, error → HTTP mapping, request ids
test/             node:test, offline
scripts/          acceptance runner
```
