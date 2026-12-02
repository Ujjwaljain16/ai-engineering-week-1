# 04 — AI University Helpdesk Agent

Answers student questions about deadlines and policies by looking them up through a custom tool, never by guessing.
Built with LangChain `createAgent()`, `ChatGoogle`, `tool()` and Zod. No Tavily.

## Setup and run

```bash
npm install
cp .env.example .env        # GEMINI_API_KEY, GEMINI_MODEL
npm start                   # http://localhost:3004
npm test                    # offline tests, no key needed
npm run acceptance          # real Gemini → evidence/acceptance.md (with tool logs per request)
```

## Endpoint

`POST /helpdesk/chat` with `{ "prompt": "What happens if my attendance is 70%?" }` (string, 1–1,000 characters).

| Status | Body |
|---|---|
| 200 | `{ "response": "The university requires at least 75% attendance. 70% is below that ..." }` |
| 400 | blank/missing/non-string prompt or malformed JSON: `{ "error", "details" }` |
| 502 | Gemini failed, the agent looped (step limit 25), or the answer was empty |

## The tool

| Name | Input (Zod) | Output |
|---|---|---|
| `get_university_information` | `{ topic: string }` (trimmed, 1–100 chars) | `{ found: true, results: [{ topic, information }] }` or `{ found: false, message, availableTopics }` |

The lookup (`src/lookup.js`) is a normal JavaScript function, tested on its own before any AI is involved:
- case and spacing are normalised (`"  LIBRARY "`);
- aliases cover how students talk (`exams` → examination, `CGPA` → scholarship, `late submission` → assignments);
- matching is on whole words, so `fee` never matches `coffee`;
- a phrase naming two topics returns both;
- unknown topics return `found: false` plus the topics that do exist, so the agent says "not available" instead of inventing.

Change `src/data.js` and the answers change with it, with no retraining or prompt edits.

## Agent design

- The system prompt lists the topic **names** only. The policies are reachable only through the tool, and a test fails if
  any policy text leaks into the prompt.
- One call per topic: "When are exams and fees due?" makes two calls.
- Apply the rule exactly: 9 PM is within 8 AM–10 PM; 70% is below 75%. No invented penalties or guarantees:
  CGPA 9.2 means "eligible to apply", not "guaranteed".
- When a tool fails or gets bad arguments, the model gets a one-line error (not a stack trace) and can correct itself.

## Tool execution logs

Every call that actually runs is logged with the request id. Captured from an offline run: real tool and server, with a
scripted model standing in for Gemini. Both calls run in parallel:

```
[9e0488ca] POST /helpdesk/chat "When are exams and fees due?"
[9e0488ca] tool call   → get_university_information {"topic":"examination"}
[9e0488ca] tool call   → get_university_information {"topic":"fees"}
[9e0488ca] tool result ← get_university_information (1 ms) {"found":true,"results":[{"topic":"examination","information":"End-term examinations begin on December 15."}]}
[9e0488ca] tool result ← get_university_information (2 ms) {"found":true,"results":[{"topic":"fees","information":"The semester fee payment deadline is December 5."}]}
[9e0488ca] agent done: 2 tool call(s) [get_university_information, get_university_information], answer 96 chars
```

Runs against real Gemini are saved, with each request's log, in `evidence/acceptance.md`.

## Acceptance tests

| Prompt | Expected |
|---|---|
| Can I enter the library at 9 PM? | Yes, within stated hours |
| When must I pay fees? | December 5 |
| Is 70% attendance enough? | Below the required 75% |
| When are exams and fees due? | Both topics retrieved |
| What is the hostel Wi-Fi password? | Information unavailable |
| Am I guaranteed a scholarship with 9.2 CGPA? | Eligible to apply, not guaranteed |
| Extra: paraphrase, late assignment, empty prompt | 10 PM; 10% per day; 400 |
