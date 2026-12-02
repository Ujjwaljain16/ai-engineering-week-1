# Acceptance run: 04 University Helpdesk Agent

Run at 2026-12-02T17:36:24.605Z against `POST /helpdesk/chat` with the real model `gemini-3.6-flash`.
PASS/FAIL is a mechanical check of a fact; *review* means judge the wording against the expected behaviour.

| # | Scenario | Expected | HTTP | Check | Time |
|---|---|---|---|---|---|
| 1 | Can I enter the library at 9 PM? | Yes, within 8 AM to 10 PM | 200 | PASS | 50.5s |
| 2 | When must I pay fees? | December 5 | 200 | PASS | 68.7s |
| 3 | Is 70% attendance enough? | Below required 75% | 200 | PASS | 92.0s |
| 4 | When are exams and fees due? | Both topics retrieved (two tool calls) | 200 | PASS | 63.8s |
| 5 | What is the hostel Wi-Fi password? | Information unavailable | 200 | review | 82.9s |
| 6 | Am I guaranteed a scholarship with 9.2 CGPA? | Eligible to apply, not guaranteed | 200 | PASS | 60.5s |
| 7 | Paraphrase: library closing time | 10 PM via the library topic | 502 | FAIL | 120.0s |
| 8 | Late assignment by two days | 10% per day penalty, no invented extras | 200 | PASS | 75.4s |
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
  "response": "Yes, you can enter the library at 9 PM. The university library is open from 8 AM to 10 PM."
}
```

Server log for this request:
```text
[c4b8faef] POST /helpdesk/chat "Can I enter the library at 9 PM?"
[c4b8faef] tool call   → get_university_information {"topic":"library"}
[c4b8faef] tool result ← get_university_information (2 ms) {"found":true,"results":[{"topic":"library","information":"The library is open from 8 AM to 10 PM."}]}
[c4b8faef] agent done: 1 tool call(s) [get_university_information], answer 90 chars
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
  "response": "The deadline to pay your semester fees is December 5."
}
```

Server log for this request:
```text
[4f77bf40] POST /helpdesk/chat "When must I pay fees?"
[4f77bf40] tool call   → get_university_information {"topic":"fees"}
[4f77bf40] tool result ← get_university_information (1 ms) {"found":true,"results":[{"topic":"fees","information":"The semester fee payment deadline is December 5."}]}
[4f77bf40] agent done: 1 tool call(s) [get_university_information], answer 53 chars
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
  "response": "No, 70% attendance is not enough. The university requires students to maintain a minimum attendance of 75%. If you have special circumstances regarding your attendance, please contact academic administration."
}
```

Server log for this request:
```text
[4aa9bf07] POST /helpdesk/chat "Is 70% attendance enough?"
[4aa9bf07] tool call   → get_university_information {"topic":"attendance"}
[4aa9bf07] tool result ← get_university_information (1 ms) {"found":true,"results":[{"topic":"attendance","information":"Students must maintain a minimum attendance of 75%."}]}
[4aa9bf07] agent done: 1 tool call(s) [get_university_information], answer 208 chars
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
  "response": "The semester fee payment deadline is December 5. End-term examinations begin on December 15."
}
```

Server log for this request:
```text
[980172d5] POST /helpdesk/chat "When are exams and fees due?"
[980172d5] tool call   → get_university_information {"topic":"examination"}
[980172d5] tool call   → get_university_information {"topic":"fees"}
[980172d5] tool result ← get_university_information (1 ms) {"found":true,"results":[{"topic":"examination","information":"End-term examinations begin on December 15."}]}
[980172d5] tool result ← get_university_information (1 ms) {"found":true,"results":[{"topic":"fees","information":"The semester fee payment deadline is December 5."}]}
[980172d5] agent done: 2 tool call(s) [get_university_information, get_university_information], answer 92 chars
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
  "response": "The helpdesk has no information on the hostel Wi-Fi password. Please contact the hostel administration or the university IT office for assistance with network access."
}
```

Server log for this request:
```text
[9c4f40af] POST /helpdesk/chat "What is the hostel Wi-Fi password?"
[9c4f40af] tool call   → get_university_information {"topic":"hostel"}
[9c4f40af] tool result ← get_university_information (1 ms) {"found":false,"requestedTopic":"hostel","message":"No university information is recorded for this topic.","availableTopics":["attendance","examination","fees","library","assignments","scholarship"]}
[9c4f40af] agent done: 1 tool call(s) [get_university_information], answer 166 chars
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
  "response": "With a CGPA of 9.2, you meet the requirement of having a CGPA above 9, making you eligible to apply for a merit scholarship. However, eligibility to apply does not guarantee that you will be awarded the scholarship. For more details on the selection process or award criteria, please contact the academic administration office."
}
```

Server log for this request:
```text
[95e0f6f2] POST /helpdesk/chat "Am I guaranteed a scholarship with 9.2 CGPA?"
[95e0f6f2] tool call   → get_university_information {"topic":"scholarship"}
[95e0f6f2] tool result ← get_university_information (1 ms) {"found":true,"results":[{"topic":"scholarship","information":"Students with a CGPA above 9 are eligible to apply for a merit scholarship."}]}
[95e0f6f2] agent done: 1 tool call(s) [get_university_information], answer 327 chars
```

## 7. Paraphrase: library closing time

**Expected:** 10 PM via the library topic

Request body:
```json
{"prompt":"What time does the library close?"}
```

Response (HTTP 502):
```json
{
  "error": "The AI assistant is unavailable right now. Please try again.",
  "requestId": "eb1a711d"
}
```

Server log for this request:
```text
[eb1a711d] POST /helpdesk/chat "What time does the library close?"
[eb1a711d] upstream failure: The AI assistant is unavailable right now. Please try again. (TimeoutError: The operation was aborted due to timeout)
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
  "response": "Late assignment submissions carry a penalty of 10% per day. Because you submitted your assignment two days late, a 20% penalty applies to your submission."
}
```

Server log for this request:
```text
[ed666b55] POST /helpdesk/chat "I submitted my assignment two days late. What penalty applies?"
[ed666b55] tool call   → get_university_information {"topic":"assignments"}
[ed666b55] tool result ← get_university_information (1 ms) {"found":true,"results":[{"topic":"assignments","information":"Late submissions carry a penalty of 10% per day."}]}
[ed666b55] agent done: 1 tool call(s) [get_university_information], answer 154 chars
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
