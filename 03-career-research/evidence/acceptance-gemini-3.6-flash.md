# Acceptance run: 03 Career Research Assistant

Run at 2026-12-02T19:26:15.754Z against `POST /career/analyze` with the real model `gemini-3.6-flash`.
PASS/FAIL is a mechanical check of a fact; *review* means judge the wording against the expected behaviour.

| # | Scenario | Expected | HTTP | Check | Time |
|---|---|---|---|---|---|
| 1 | Frontend role, React skills | Frontend-specific roadmap with sources | 502 | FAIL | 120.2s |
| 2 | Backend role, Node.js skills | Backend-specific roadmap with sources | 502 | FAIL | 120.0s |
| 3 | AI Engineer, no AI skills | Beginner-friendly plan | 502 | FAIL | 120.0s |
| 4 | Different target location | Location-relevant research (Germany) | 502 | FAIL | 120.0s |
| 5 | Missing target role | HTTP 400 | 400 | PASS | 0.0s |
| 6 | Empty skills array (beginner) | Allowed; starts from fundamentals | 502 | FAIL | 120.0s |
| 7 | Bonus: weeksAvailable = 6 | Six-week roadmap | 502 | FAIL | 120.0s |

## 1. Frontend role, React skills

**Expected:** Frontend-specific roadmap with sources

Request body:
```json
{"targetRole":"Frontend Developer","currentSkills":["HTML","CSS","JavaScript","React"],"experienceLevel":"Fresher","location":"Bengaluru, India"}
```

Response (HTTP 502):
```json
{
  "error": "The AI assistant is unavailable right now. Please try again.",
  "requestId": "8d8d64a1"
}
```

Server log for this request:
```text
[8d8d64a1] POST /career/analyze role="Frontend Developer" location="Bengaluru, India" skills=4 weeks=4
[8d8d64a1] tool call   → tavily_search {"query":"Frontend Developer fresher job requirements Bengaluru 2026"}
[8d8d64a1] tool call   → tavily_search {"query":"Frontend Developer skills in demand Bengaluru freshers"}
[8d8d64a1] tool result ← tavily_search (1931 ms) {"query":"Frontend Developer fresher job requirements Bengaluru 2026","follow_up_questions":null,"answer":null,"images":[],"results":[{"url":"https://www.bestkaam.com/frontend-developer-jobs-in-bangalore","title":"Frontend Developer Jobs in Bengaluru (2026) | BestKaam","score":0.7592254,"content":"#…
[8d8d64a1] tool result ← tavily_search (2539 ms) {"query":"Frontend Developer skills in demand Bengaluru freshers","follow_up_questions":null,"answer":null,"images":[],"results":[{"url":"https://www.placementindia.com/job-search/front-end-web-developer-fresher-jobs-in-bangalore.htm","title":"Frontend Web Developer Fresher Jobs in Bangalore | Lates…
[8d8d64a1] upstream failure: The AI assistant is unavailable right now. Please try again. (TimeoutError: The operation was aborted due to timeout)
```

## 2. Backend role, Node.js skills

**Expected:** Backend-specific roadmap with sources

Request body:
```json
{"targetRole":"Backend Developer","currentSkills":["JavaScript","Node.js","Express","MongoDB"],"experienceLevel":"Fresher","location":"India"}
```

Response (HTTP 502):
```json
{
  "error": "The AI assistant is unavailable right now. Please try again.",
  "requestId": "0a5f7c0a"
}
```

Server log for this request:
```text
[0a5f7c0a] POST /career/analyze role="Backend Developer" location="India" skills=4 weeks=4
[0a5f7c0a] tool call   → tavily_search {"query":"Backend Developer fresher job requirements India 2026"}
[0a5f7c0a] tool call   → tavily_search {"query":"Backend Developer skills in demand India 2025 2026"}
[0a5f7c0a] tool call   → tavily_search {"query":"Node js Express fresher backend developer requirements India"}
[0a5f7c0a] tool result ← tavily_search (2039 ms) {"query":"Backend Developer fresher job requirements India 2026","follow_up_questions":null,"answer":null,"images":[],"results":[{"url":"https://www.hire22.ai/hr-trendz/backend-developer-job-description","title":"Backend Developer Job Description: Roles, Skills and Salary India 2026","score":0.88670…
[0a5f7c0a] tool result ← tavily_search (2439 ms) {"query":"Node js Express fresher backend developer requirements India","follow_up_questions":null,"answer":null,"images":[],"results":[{"url":"https://www.glassdoor.co.in/Job/india-fresher-mongodb-node-js-developer-jobs-SRCH_IL.0,5_IN115_KO6,39.htm","title":"110 fresher mongodb node js developer jo…
[0a5f7c0a] tool result ← tavily_search (2440 ms) {"query":"Backend Developer skills in demand India 2025 2026","follow_up_questions":null,"answer":null,"images":[],"results":[{"url":"https://muneebdev.com/software-development-job-market-india-2025","title":"Software Development Job Market India 2025","score":0.9040440640372412,"content":"Whether y…
[0a5f7c0a] upstream failure: The AI assistant is unavailable right now. Please try again. (TimeoutError: The operation was aborted due to timeout)
```

## 3. AI Engineer, no AI skills

**Expected:** Beginner-friendly plan

Request body:
```json
{"targetRole":"AI Engineer","currentSkills":["Excel"],"experienceLevel":"Fresher","location":"India"}
```

Response (HTTP 502):
```json
{
  "error": "The AI assistant is unavailable right now. Please try again.",
  "requestId": "c3c2e5e0"
}
```

Server log for this request:
```text
[c3c2e5e0] POST /career/analyze role="AI Engineer" location="India" skills=1 weeks=4
[c3c2e5e0] tool call   → tavily_search {"query":"AI Engineer fresher job requirements India 2026"}
[c3c2e5e0] tool call   → tavily_search {"query":"AI Engineer skills in demand India 2026"}
[c3c2e5e0] tool call   → tavily_search {"query":"junior AI Engineer skills requirements India"}
[c3c2e5e0] tool result ← tavily_search (2750 ms) {"query":"junior AI Engineer skills requirements India","follow_up_questions":null,"answer":null,"images":[],"results":[{"url":"https://www.digitalregenesys.com/blog/how-to-become-an-ai-engineer-in-india","title":"How to Become an AI Engineer in India | Beginner Guide","score":0.9127689020226438,"co…
[c3c2e5e0] tool result ← tavily_search (2753 ms) {"query":"AI Engineer fresher job requirements India 2026","follow_up_questions":null,"answer":null,"images":[],"results":[{"url":"https://papersadda.com/article/ai-genai-jobs-for-freshers-india-2026","title":"AI Jobs for Freshers in India 2026: Roles, Skills, Pay | PA","score":0.7876047,"content":"…
[c3c2e5e0] tool result ← tavily_search (2798 ms) {"query":"AI Engineer skills in demand India 2026","follow_up_questions":null,"answer":null,"images":[],"results":[{"url":"https://aijobindia.com/ai-engineer-salary-in-india","title":"AI Engineer Salary in India 2026 - Fresher से Experienced तक","score":0.8615838819316963,"content":"इस लिए आपको नीचे…
[c3c2e5e0] upstream failure: The AI assistant is unavailable right now. Please try again. (TimeoutError: The operation was aborted due to timeout)
```

## 4. Different target location

**Expected:** Location-relevant research (Germany)

Request body:
```json
{"targetRole":"Backend Developer","currentSkills":["Java","Spring Boot"],"experienceLevel":"Junior (1 year)","location":"Berlin, Germany"}
```

Response (HTTP 502):
```json
{
  "error": "The AI assistant is unavailable right now. Please try again.",
  "requestId": "a2084e23"
}
```

Server log for this request:
```text
[a2084e23] POST /career/analyze role="Backend Developer" location="Berlin, Germany" skills=2 weeks=4
[a2084e23] tool call   → tavily_search {"query":"Junior Backend Developer Java Spring Boot job requirements Berlin Germany 2025 2026"}
[a2084e23] tool call   → tavily_search {"query":"Java Backend Developer skills in demand Berlin Germany"}
[a2084e23] tool result ← tavily_search (2147 ms) {"query":"Java Backend Developer skills in demand Berlin Germany","follow_up_questions":null,"answer":null,"images":[],"results":[{"url":"https://www.skillta.tech/germany/skills-in-demand","title":"Most In-Demand Tech Skills in Germany (2027) | Skillta","content":"## Free SkillTa tools for in-demand…
[a2084e23] tool result ← tavily_search (2384 ms) {"query":"Junior Backend Developer Java Spring Boot job requirements Berlin Germany 2025 2026","follow_up_questions":null,"answer":null,"images":[],"results":[{"url":"https://www.stepstone.de/jobs/junior-java-entwickler/in-berlin","title":"Junior Java Entwickler/in: 28 Jobs & Stellenangebote in Berl…
[a2084e23] upstream failure: The AI assistant is unavailable right now. Please try again. (TimeoutError: The operation was aborted due to timeout)
```

## 5. Missing target role

**Expected:** HTTP 400

Request body:
```json
{"currentSkills":["JavaScript"],"experienceLevel":"Fresher","location":"India"}
```

Response (HTTP 400):
```json
{
  "error": "Invalid request.",
  "details": [
    {
      "field": "targetRole",
      "message": "targetRole is required."
    }
  ]
}
```

## 6. Empty skills array (beginner)

**Expected:** Allowed; starts from fundamentals

Request body:
```json
{"targetRole":"Data Analyst","currentSkills":[],"experienceLevel":"Student","location":"Pune, India"}
```

Response (HTTP 502):
```json
{
  "error": "The AI assistant is unavailable right now. Please try again.",
  "requestId": "2daa6694"
}
```

Server log for this request:
```text
[2daa6694] POST /career/analyze role="Data Analyst" location="Pune, India" skills=0 weeks=4
[2daa6694] upstream failure: The AI assistant is unavailable right now. Please try again. (TimeoutError: The operation was aborted due to timeout)
```

## 7. Bonus: weeksAvailable = 6

**Expected:** Six-week roadmap

Request body:
```json
{"targetRole":"DevOps Engineer","currentSkills":["Linux","Git"],"experienceLevel":"Fresher","location":"Hyderabad, India","weeksAvailable":6}
```

Response (HTTP 502):
```json
{
  "error": "The AI assistant is unavailable right now. Please try again.",
  "requestId": "e5fb1646"
}
```

Server log for this request:
```text
[e5fb1646] POST /career/analyze role="DevOps Engineer" location="Hyderabad, India" skills=2 weeks=6
[e5fb1646] tool call   → tavily_search {"query":"DevOps Engineer fresher job requirements Hyderabad 2026"}
[e5fb1646] tool call   → tavily_search {"query":"DevOps Engineer entry level skills Hyderabad India"}
[e5fb1646] tool call   → tavily_search {"query":"fresher DevOps engineer job postings Hyderabad 2026"}
[e5fb1646] upstream failure: The AI assistant is unavailable right now. Please try again. (TimeoutError: The operation was aborted due to timeout)
```
