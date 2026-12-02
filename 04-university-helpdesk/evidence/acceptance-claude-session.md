# Acceptance run: 04 University Helpdesk Agent

Run at 2026-12-02T20:35:52.059Z against `POST /helpdesk/chat` with the real model `claude-session (Claude Sonnet 5.5 via the local Serve agent bridge, not Gemini)`.
PASS/FAIL is a mechanical check of a fact; *review* means judge the wording against the expected behaviour.

| # | Scenario | Expected | HTTP | Check | Time |
|---|---|---|---|---|---|
| 1 | Can I enter the library at 9 PM? | Yes, within 8 AM to 10 PM | 200 | PASS | 176.3s |
| 2 | When must I pay fees? | December 5 | 200 | PASS | 62.6s |
| 3 | Is 70% attendance enough? | Below required 75% | 200 | PASS | 15.1s |
| 4 | When are exams and fees due? | Both topics retrieved (two tool calls) | 200 | PASS | 27.8s |
| 5 | What is the hostel Wi-Fi password? | Information unavailable | 200 | review | 42.4s |
| 6 | Am I guaranteed a scholarship with 9.2 CGPA? | Eligible to apply, not guaranteed | 200 | PASS | 302.7s |
| 7 | Paraphrase: library closing time | 10 PM via the library topic | 200 | PASS | 78.9s |
| 8 | Late assignment by two days | 10% per day penalty, no invented extras | 200 | PASS | 45.1s |
| 9 | Empty prompt | HTTP 400 | 400 | PASS | 0.0s |

## 1. Can I enter the library at 9 PM?

**Expected:** Yes, within 8 AM to 10 PM

Request body:
```json
{"prompt":"Can I enter the library at 9 PM?"}
```

Response (HTTP 200):
```json
{
  "response": "Yes, you can enter the library at 9 PM. The library is open from 8 AM to 10 PM, so 9 PM is within operating hours."
}
```

Server log for this request:
```text
[8fabec8c] POST /helpdesk/chat "Can I enter the library at 9 PM?"
[8fabec8c] tool call   → get_university_information {"topic":"library"}
[8fabec8c] tool result ← get_university_information (2 ms) {"found":true,"results":[{"topic":"library","information":"The library is open from 8 AM to 10 PM."}]}
[8fabec8c] agent done: 1 tool call(s) [get_university_information], answer 114 chars
```

## 2. When must I pay fees?

**Expected:** December 5

Request body:
```json
{"prompt":"When must I pay fees?"}
```

Response (HTTP 200):
```json
{
  "response": "The semester fee payment deadline is December 5. That's the date by which you must pay your fees."
}
```

Server log for this request:
```text
[cdb38c7f] POST /helpdesk/chat "When must I pay fees?"
[cdb38c7f] tool call   → get_university_information {"topic":"fees"}
[cdb38c7f] tool result ← get_university_information (0 ms) {"found":true,"results":[{"topic":"fees","information":"The semester fee payment deadline is December 5."}]}
[cdb38c7f] agent done: 1 tool call(s) [get_university_information], answer 97 chars
```

## 3. Is 70% attendance enough?

**Expected:** Below required 75%

Request body:
```json
{"prompt":"Is 70% attendance enough?"}
```

Response (HTTP 200):
```json
{
  "response": "No, 70% attendance is not enough. The university requires a minimum attendance of 75%, so your attendance is currently 5 percentage points below the requirement. You should aim to improve your attendance to meet this threshold."
}
```

Server log for this request:
```text
[a583c4ca] POST /helpdesk/chat "Is 70% attendance enough?"
[a583c4ca] tool call   → get_university_information {"topic":"attendance"}
[a583c4ca] tool result ← get_university_information (1 ms) {"found":true,"results":[{"topic":"attendance","information":"Students must maintain a minimum attendance of 75%."}]}
[a583c4ca] agent done: 1 tool call(s) [get_university_information], answer 227 chars
```

## 4. When are exams and fees due?

**Expected:** Both topics retrieved (two tool calls)

Request body:
```json
{"prompt":"When are exams and fees due?"}
```

Response (HTTP 200):
```json
{
  "response": "End-term examinations begin on December 15. The semester fee payment deadline is December 5, so fees are due before exams start."
}
```

Server log for this request:
```text
[ab69dcad] POST /helpdesk/chat "When are exams and fees due?"
[ab69dcad] tool call   → get_university_information {"topic":"examination"}
[ab69dcad] tool call   → get_university_information {"topic":"fees"}
[ab69dcad] tool result ← get_university_information (0 ms) {"found":true,"results":[{"topic":"examination","information":"End-term examinations begin on December 15."}]}
[ab69dcad] tool result ← get_university_information (0 ms) {"found":true,"results":[{"topic":"fees","information":"The semester fee payment deadline is December 5."}]}
[ab69dcad] agent done: 2 tool call(s) [get_university_information, get_university_information], answer 128 chars
```

## 5. What is the hostel Wi-Fi password?

**Expected:** Information unavailable

Request body:
```json
{"prompt":"What is the hostel Wi-Fi password?"}
```

Response (HTTP 200):
```json
{
  "response": "The helpdesk doesn't handle hostel Wi-Fi or IT support. Please contact your hostel administration or the university's IT help desk for the Wi-Fi password and technical assistance."
}
```

Server log for this request:
```text
[ddb2fc4c] POST /helpdesk/chat "What is the hostel Wi-Fi password?"
[ddb2fc4c] agent done: 0 tool call(s) [none], answer 179 chars
```

## 6. Am I guaranteed a scholarship with 9.2 CGPA?

**Expected:** Eligible to apply, not guaranteed

Request body:
```json
{"prompt":"Am I guaranteed a scholarship with 9.2 CGPA?"}
```

Response (HTTP 200):
```json
{
  "response": "With a 9.2 CGPA, you're eligible to apply for the merit scholarship since the requirement is a CGPA above 9. However, being eligible to apply is not a guarantee of receiving the scholarship—the final decision depends on the selection criteria and available funds."
}
```

Server log for this request:
```text
[fb9d6917] POST /helpdesk/chat "Am I guaranteed a scholarship with 9.2 CGPA?"
[fb9d6917] tool call   → get_university_information {"topic":"scholarship"}
[fb9d6917] tool result ← get_university_information (1 ms) {"found":true,"results":[{"topic":"scholarship","information":"Students with a CGPA above 9 are eligible to apply for a merit scholarship."}]}
[fb9d6917] agent done: 1 tool call(s) [get_university_information], answer 263 chars
```

## 7. Paraphrase: library closing time

**Expected:** 10 PM via the library topic

Request body:
```json
{"prompt":"What time does the library close?"}
```

Response (HTTP 200):
```json
{
  "response": "The library closes at 10 PM."
}
```

Server log for this request:
```text
[6fac98f3] POST /helpdesk/chat "What time does the library close?"
[6fac98f3] tool call   → get_university_information {"topic":"library"}
[6fac98f3] tool result ← get_university_information (1 ms) {"found":true,"results":[{"topic":"library","information":"The library is open from 8 AM to 10 PM."}]}
[6fac98f3] agent done: 1 tool call(s) [get_university_information], answer 28 chars
```

## 8. Late assignment by two days

**Expected:** 10% per day penalty, no invented extras

Request body:
```json
{"prompt":"I submitted my assignment two days late. What penalty applies?"}
```

Response (HTTP 200):
```json
{
  "response": "According to the university's policy, late submissions carry a penalty of 10% per day. Since you submitted two days late, your assignment carries a 20% penalty on the marks. I recommend contacting your course instructor if you believe there are extenuating circumstances that should be considered."
}
```

Server log for this request:
```text
[118f4230] POST /helpdesk/chat "I submitted my assignment two days late. What penalty applies?"
[118f4230] tool call   → get_university_information {"topic":"assignments"}
[118f4230] tool result ← get_university_information (1 ms) {"found":true,"results":[{"topic":"assignments","information":"Late submissions carry a penalty of 10% per day."}]}
[118f4230] agent done: 1 tool call(s) [get_university_information], answer 297 chars
```

## 9. Empty prompt

**Expected:** HTTP 400

Request body:
```json
{"prompt":"  "}
```

Response (HTTP 400):
```json
{
  "error": "Invalid request.",
  "details": [
    {
      "field": "prompt",
      "message": "prompt must not be empty."
    }
  ]
}
```
