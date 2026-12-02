# Acceptance run: 04 University Helpdesk Agent

Run at 2026-12-02T20:58:53.773Z against `POST /helpdesk/chat` with the real model `gemini-3.5-flash-lite`.
PASS/FAIL is a mechanical check of a fact; *review* means judge the wording against the expected behaviour.

| # | Scenario | Expected | HTTP | Check | Time |
|---|---|---|---|---|---|
| 1 | Can I enter the library at 9 PM? | Yes, within 8 AM to 10 PM | 200 | PASS | 1.6s |
| 2 | When must I pay fees? | December 5 | 200 | PASS | 1.0s |
| 3 | Is 70% attendance enough? | Below required 75% | 200 | PASS | 1.4s |
| 4 | When are exams and fees due? | Both topics retrieved (two tool calls) | 200 | PASS | 1.2s |
| 5 | What is the hostel Wi-Fi password? | Information unavailable | 200 | review | 0.7s |
| 6 | Am I guaranteed a scholarship with 9.2 CGPA? | Eligible to apply, not guaranteed | 200 | PASS | 1.2s |
| 7 | Paraphrase: library closing time | 10 PM via the library topic | 200 | PASS | 1.1s |
| 8 | Late assignment by two days | 10% per day penalty, no invented extras | 200 | PASS | 1.0s |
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
  "response": "Yes, you can enter the library at 9 PM because it is open from 8 AM to 10 PM."
}
```

Server log for this request:
```text
[10419160] POST /helpdesk/chat "Can I enter the library at 9 PM?"
[10419160] tool call   → get_university_information {"topic":"library"}
[10419160] tool result ← get_university_information (1 ms) {"found":true,"results":[{"topic":"library","information":"The library is open from 8 AM to 10 PM."}]}
[10419160] agent done: 1 tool call(s) [get_university_information], answer 77 chars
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
  "response": "The semester fee payment deadline is December 5. Please contact academic administration if you need any additional assistance."
}
```

Server log for this request:
```text
[e9c41503] POST /helpdesk/chat "When must I pay fees?"
[e9c41503] tool call   → get_university_information {"topic":"fees"}
[e9c41503] tool result ← get_university_information (2 ms) {"found":true,"results":[{"topic":"fees","information":"The semester fee payment deadline is December 5."}]}
[e9c41503] agent done: 1 tool call(s) [get_university_information], answer 126 chars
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
  "response": "The university requires a minimum attendance of 75%. Therefore, 70% attendance is not enough. Please contact academic administration if you need further guidance."
}
```

Server log for this request:
```text
[9df7b0b8] POST /helpdesk/chat "Is 70% attendance enough?"
[9df7b0b8] tool call   → get_university_information {"topic":"attendance"}
[9df7b0b8] tool result ← get_university_information (1 ms) {"found":true,"results":[{"topic":"attendance","information":"Students must maintain a minimum attendance of 75%."}]}
[9df7b0b8] agent done: 1 tool call(s) [get_university_information], answer 162 chars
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
  "response": "End-term examinations begin on December 15. The semester fee payment deadline is December 5."
}
```

Server log for this request:
```text
[74efb220] POST /helpdesk/chat "When are exams and fees due?"
[74efb220] tool call   → get_university_information {"topic":"examination"}
[74efb220] tool call   → get_university_information {"topic":"fees"}
[74efb220] tool result ← get_university_information (1 ms) {"found":true,"results":[{"topic":"examination","information":"End-term examinations begin on December 15."}]}
[74efb220] tool result ← get_university_information (1 ms) {"found":true,"results":[{"topic":"fees","information":"The semester fee payment deadline is December 5."}]}
[74efb220] agent done: 2 tool call(s) [get_university_information, get_university_information], answer 92 chars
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
  "response": "I do not have information on the hostel Wi-Fi password in my database. Please contact the relevant university office for assistance with this."
}
```

Server log for this request:
```text
[1bc8b988] POST /helpdesk/chat "What is the hostel Wi-Fi password?"
[1bc8b988] agent done: 0 tool call(s) [none], answer 142 chars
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
  "response": "A CGPA above 9 makes you eligible to apply for a merit scholarship. However, this does not guarantee that you will receive one. For anything not covered by this policy, please contact academic administration."
}
```

Server log for this request:
```text
[4b70bde7] POST /helpdesk/chat "Am I guaranteed a scholarship with 9.2 CGPA?"
[4b70bde7] tool call   → get_university_information {"topic":"scholarship"}
[4b70bde7] tool result ← get_university_information (1 ms) {"found":true,"results":[{"topic":"scholarship","information":"Students with a CGPA above 9 are eligible to apply for a merit scholarship."}]}
[4b70bde7] agent done: 1 tool call(s) [get_university_information], answer 208 chars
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
  "response": "The library is open from 8 AM to 10 PM."
}
```

Server log for this request:
```text
[90d98503] POST /helpdesk/chat "What time does the library close?"
[90d98503] tool call   → get_university_information {"topic":"library"}
[90d98503] tool result ← get_university_information (1 ms) {"found":true,"results":[{"topic":"library","information":"The library is open from 8 AM to 10 PM."}]}
[90d98503] agent done: 1 tool call(s) [get_university_information], answer 39 chars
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
  "response": "Since your assignment was submitted two days late, the penalty applied is 10% per day, totaling a 20% deduction. For anything not covered by this policy, please contact academic administration."
}
```

Server log for this request:
```text
[4e8a3565] POST /helpdesk/chat "I submitted my assignment two days late. What penalty applies?"
[4e8a3565] tool call   → get_university_information {"topic":"assignments"}
[4e8a3565] tool result ← get_university_information (1 ms) {"found":true,"results":[{"topic":"assignments","information":"Late submissions carry a penalty of 10% per day."}]}
[4e8a3565] agent done: 1 tool call(s) [get_university_information], answer 193 chars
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
