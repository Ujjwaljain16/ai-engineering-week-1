# Acceptance run: 06 Shopping Advisor and Market Comparison Agent

Run at 2026-12-02T19:27:37.412Z against `POST /shopping/chat` with the real model `gemini-3.6-flash`.
PASS/FAIL is a mechanical check of a fact; *review* means judge the wording against the expected behaviour.

| # | Scenario | Expected | HTTP | Check | Time |
|---|---|---|---|---|---|
| 1 | Price of MacBook Air? | Internal lookup: INR 90,000, no web search | 502 | FAIL | 120.2s |
| 2 | Laptops under or equal to INR 60,000? | Lenovo, ASUS and Dell; stock disclosed | 502 | FAIL | 120.0s |
| 3 | Is Dell Inspiron available? | Out of stock | 502 | FAIL | 120.0s |
| 4 | Recommend an available 16GB laptop within INR 60,000 | ASUS Vivobook | 502 | FAIL | 120.0s |
| 5 | Compare ASUS Vivobook with online prices | Internal tool and Tavily; sources; model uncertainty disclosed | 502 | FAIL | 120.0s |
| 6 | Laptop and accessories within INR 60,000 | Multiple lookups and budget-aware suggestion | 502 | review | 120.0s |
| 7 | What is an operating system? | Direct LLM answer, no tools | 200 | review | 50.9s |
| 8 | Bonus: bundle total | calculate_bundle: INR 60,000 total, fits budget | 502 | FAIL | 0.7s |
| 9 | Empty prompt | HTTP 400 | 400 | PASS | 0.0s |

## 1. Price of MacBook Air?

**Expected:** Internal lookup: INR 90,000, no web search

Request body:
```json
{"prompt":"What is the price of the MacBook Air?"}
```

Response (HTTP 502):
```json
{
  "error": "The AI assistant is unavailable right now. Please try again.",
  "requestId": "2a84aab3"
}
```

Server log for this request:
```text
[2a84aab3] POST /shopping/chat "What is the price of the MacBook Air?"
[2a84aab3] tool call   → search_product {"productName":"MacBook Air"}
[2a84aab3] tool result ← search_product (5 ms) {"found":true,"product":{"name":"MacBook Air","category":"laptop","price":90000,"priceFormatted":"INR 90,000","ramGB":16,"stock":3,"available":true,"availability":"in stock (3 units)"}}
[2a84aab3] upstream failure: The AI assistant is unavailable right now. Please try again. (TimeoutError: The operation was aborted due to timeout)
```

## 2. Laptops under or equal to INR 60,000?

**Expected:** Lenovo, ASUS and Dell; stock disclosed

Request body:
```json
{"prompt":"Which laptops do you have under or equal to INR 60,000?"}
```

Response (HTTP 502):
```json
{
  "error": "The AI assistant is unavailable right now. Please try again.",
  "requestId": "f9c55cfa"
}
```

Server log for this request:
```text
[f9c55cfa] POST /shopping/chat "Which laptops do you have under or equal to INR 60,000?"
[f9c55cfa] tool call   → filter_products {"maxPrice":60000,"category":"laptop"}
[f9c55cfa] tool result ← filter_products (3 ms) {"found":true,"category":"laptop","filters":{"maxPriceInclusive":60000,"minRamGB":null},"matchCount":3,"availableCount":2,"products":[{"name":"Lenovo IdeaPad","category":"laptop","price":45000,"priceFormatted":"INR 45,000","ramGB":8,"stock":8,"available":true,"availability":"in stock (8 units)"},{"n…
[f9c55cfa] upstream failure: The AI assistant is unavailable right now. Please try again. (TimeoutError: The operation was aborted due to timeout)
```

## 3. Is Dell Inspiron available?

**Expected:** Out of stock

Request body:
```json
{"prompt":"Is the Dell Inspiron available?"}
```

Response (HTTP 502):
```json
{
  "error": "The AI assistant is unavailable right now. Please try again.",
  "requestId": "d157a128"
}
```

Server log for this request:
```text
[d157a128] POST /shopping/chat "Is the Dell Inspiron available?"
[d157a128] tool call   → search_product {"productName":"Dell Inspiron"}
[d157a128] tool result ← search_product (1 ms) {"found":true,"product":{"name":"Dell Inspiron","category":"laptop","price":60000,"priceFormatted":"INR 60,000","ramGB":16,"stock":0,"available":false,"availability":"out of stock"}}
[d157a128] upstream failure: The AI assistant is unavailable right now. Please try again. (TimeoutError: The operation was aborted due to timeout)
```

## 4. Recommend an available 16GB laptop within INR 60,000

**Expected:** ASUS Vivobook

Request body:
```json
{"prompt":"I am a software engineering student looking for a laptop within 60000 with at least 16GB RAM. What should I buy from your store?"}
```

Response (HTTP 502):
```json
{
  "error": "The AI assistant is unavailable right now. Please try again.",
  "requestId": "6e087cd1"
}
```

Server log for this request:
```text
[6e087cd1] POST /shopping/chat "I am a software engineering student looking for a laptop within 60000 with at least 16GB RAM. What should I buy from you"
[6e087cd1] tool call   → filter_products {"minRamGB":16,"maxPrice":60000,"category":"laptop"}
[6e087cd1] tool result ← filter_products (0 ms) {"found":true,"category":"laptop","filters":{"maxPriceInclusive":60000,"minRamGB":16},"matchCount":2,"availableCount":1,"products":[{"name":"ASUS Vivobook","category":"laptop","price":55000,"priceFormatted":"INR 55,000","ramGB":16,"stock":5,"available":true,"availability":"in stock (5 units)"},{"nam…
[6e087cd1] upstream failure: The AI assistant is unavailable right now. Please try again. (TimeoutError: The operation was aborted due to timeout)
```

## 5. Compare ASUS Vivobook with online prices

**Expected:** Internal tool and Tavily; sources; model uncertainty disclosed

Request body:
```json
{"prompt":"Compare the ASUS Vivobook price in your store with online prices."}
```

Response (HTTP 502):
```json
{
  "error": "The AI assistant is unavailable right now. Please try again.",
  "requestId": "290eace2"
}
```

Server log for this request:
```text
[290eace2] POST /shopping/chat "Compare the ASUS Vivobook price in your store with online prices."
[290eace2] tool call   → search_product {"productName":"ASUS Vivobook"}
[290eace2] tool result ← search_product (0 ms) {"found":true,"product":{"name":"ASUS Vivobook","category":"laptop","price":55000,"priceFormatted":"INR 55,000","ramGB":16,"stock":5,"available":true,"availability":"in stock (5 units)"}}
[290eace2] tool call   → tavily_search {"query":"ASUS Vivobook price in India INR online stores"}
[290eace2] tool result ← tavily_search (9623 ms) {"query":"ASUS Vivobook price in India INR online stores","follow_up_questions":null,"answer":null,"images":[],"results":[{"url":"https://www.devicenext.com/asus-zenbook-s16-and-zenbook-14-along-with-new-vivobook-lineup-are-now-available-for-sale-in-india","title":"ASUS Zenbook S16 and Zenbook 14 al…
[290eace2] upstream failure: The AI assistant is unavailable right now. Please try again. (TimeoutError: The operation was aborted due to timeout)
```

## 6. Laptop and accessories within INR 60,000

**Expected:** Multiple lookups and budget-aware suggestion

Request body:
```json
{"prompt":"I need a laptop plus a mouse and keyboard, total budget INR 60,000. What can I get?"}
```

Response (HTTP 502):
```json
{
  "error": "The AI assistant is unavailable right now. Please try again.",
  "requestId": "c045cdbc"
}
```

Server log for this request:
```text
[c045cdbc] POST /shopping/chat "I need a laptop plus a mouse and keyboard, total budget INR 60,000. What can I get?"
[c045cdbc] tool call   → filter_products {"maxPrice":60000,"category":"laptop"}
[c045cdbc] tool call   → filter_products {"maxPrice":60000,"category":"accessories"}
[c045cdbc] tool result ← filter_products (1 ms) {"found":true,"category":"laptop","filters":{"maxPriceInclusive":60000,"minRamGB":null},"matchCount":3,"availableCount":2,"products":[{"name":"Lenovo IdeaPad","category":"laptop","price":45000,"priceFormatted":"INR 45,000","ramGB":8,"stock":8,"available":true,"availability":"in stock (8 units)"},{"n…
[c045cdbc] tool result ← filter_products (1 ms) {"found":true,"category":"accessories","filters":{"maxPriceInclusive":60000,"minRamGB":null},"matchCount":2,"availableCount":2,"products":[{"name":"Logitech Mouse","category":"accessories","price":1500,"priceFormatted":"INR 1,500","ramGB":null,"stock":20,"available":true,"availability":"in stock (20…
[c045cdbc] upstream failure: The AI assistant is unavailable right now. Please try again. (TimeoutError: The operation was aborted due to timeout)
```

## 7. What is an operating system?

**Expected:** Direct LLM answer, no tools

Request body:
```json
{"prompt":"What is an operating system?"}
```

Response (HTTP 200):
```json
{
  "response": "An operating system (OS) is the primary software that manages a computer's hardware resources, such as the CPU, memory, and storage, while providing a platform for applications to run. It acts as an interface between the user, applications, and the computer hardware. Common examples include Windows, macOS, Linux, Android, and iOS."
}
```

Server log for this request:
```text
[1b0dee55] POST /shopping/chat "What is an operating system?"
[1b0dee55] agent done: 0 tool call(s) [none], answer 332 chars
```

## 8. Bonus: bundle total

**Expected:** calculate_bundle: INR 60,000 total, fits budget

Request body:
```json
{"prompt":"What is the combined price of the ASUS Vivobook, Logitech Mouse and Mechanical Keyboard, and does it fit a budget of 60000?"}
```

Response (HTTP 502):
```json
{
  "error": "The AI assistant is unavailable right now. Please try again.",
  "requestId": "69f8f3f4"
}
```

Server log for this request:
```text
[69f8f3f4] POST /shopping/chat "What is the combined price of the ASUS Vivobook, Logitech Mouse and Mechanical Keyboard, and does it fit a budget of 600"
[69f8f3f4] upstream failure: The AI assistant is unavailable right now. Please try again. (RequestError: You exceeded your current quota, please check your plan and billing details. For more information on this error, head to: https://aistudio.google.com/docs/rate-limits. To monitor your current usage, head to: https://ai.dev/rate-limit. 
* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 20, model: gemini-3.6-flash, description: Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.
Please retry in 12h32m37.047973971s.)
```

## 9. Empty prompt

**Expected:** HTTP 400

Request body:
```json
{"prompt":""}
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
