# Acceptance run: 06 Shopping Advisor and Market Comparison Agent

Run at 2026-12-02T21:02:53.829Z against `POST /shopping/chat` with the real model `gemini-3.5-flash-lite`.
PASS/FAIL is a mechanical check of a fact; *review* means judge the wording against the expected behaviour.

| # | Scenario | Expected | HTTP | Check | Time |
|---|---|---|---|---|---|
| 1 | Price of MacBook Air? | Internal lookup: INR 90,000, no web search | 200 | PASS | 1.8s |
| 2 | Laptops under or equal to INR 60,000? | Lenovo, ASUS and Dell; stock disclosed | 200 | PASS | 2.8s |
| 3 | Is Dell Inspiron available? | Out of stock | 200 | PASS | 1.6s |
| 4 | Recommend an available 16GB laptop within INR 60,000 | ASUS Vivobook | 200 | PASS | 2.0s |
| 5 | Compare ASUS Vivobook with online prices | Internal tool and Tavily; sources; model uncertainty disclosed | 200 | PASS | 4.4s |
| 6 | Laptop and accessories within INR 60,000 | Multiple lookups and budget-aware suggestion | 200 | review | 2.5s |
| 7 | What is an operating system? | Direct LLM answer, no tools | 200 | review | 1.0s |
| 8 | Bonus: bundle total | calculate_bundle: INR 60,000 total, fits budget | 200 | PASS | 1.6s |
| 9 | Empty prompt | HTTP 400 | 400 | PASS | 0.0s |

## 1. Price of MacBook Air?

**Expected:** Internal lookup: INR 90,000, no web search

Request body:
```json
{"prompt":"What is the price of the MacBook Air?"}
```

Response (HTTP 200):
```json
{
  "response": "Our store price for the MacBook Air is INR 90,000, and it is currently in stock (3 units available)."
}
```

Server log for this request:
```text
[d1cf319b] POST /shopping/chat "What is the price of the MacBook Air?"
[d1cf319b] tool call   → search_product {"productName":"MacBook Air"}
[d1cf319b] tool result ← search_product (2 ms) {"found":true,"product":{"name":"MacBook Air","category":"laptop","price":90000,"priceFormatted":"INR 90,000","ramGB":16,"stock":3,"available":true,"availability":"in stock (3 units)"}}
[d1cf319b] agent done: 1 tool call(s) [search_product], answer 100 chars
```

## 2. Laptops under or equal to INR 60,000?

**Expected:** Lenovo, ASUS and Dell; stock disclosed

Request body:
```json
{"prompt":"Which laptops do you have under or equal to INR 60,000?"}
```

Response (HTTP 200):
```json
{
  "response": "We have the following laptops under or equal to INR 60,000 in our store:\n\n* **Lenovo IdeaPad** – INR 45,000 (8 GB RAM, in stock - 8 units). Fits well under budget if you are looking for an affordable option.\n* **ASUS Vivobook** – INR 55,000 (16 GB RAM, in stock - 5 units). Fits your budget and offers higher 16 GB RAM for smoother multitasking.\n* **Dell Inspiron** – INR 60,000 (16 GB RAM, currently out of stock)."
}
```

Server log for this request:
```text
[c12df9b4] POST /shopping/chat "Which laptops do you have under or equal to INR 60,000?"
[c12df9b4] tool call   → filter_products {"maxPrice":60000,"category":"laptop"}
[c12df9b4] tool result ← filter_products (3 ms) {"found":true,"category":"laptop","filters":{"maxPriceInclusive":60000,"minRamGB":null},"matchCount":3,"availableCount":2,"products":[{"name":"Lenovo IdeaPad","category":"laptop","price":45000,"priceFormatted":"INR 45,000","ramGB":8,"stock":8,"available":true,"availability":"in stock (8 units)"},{"n…
[c12df9b4] agent done: 1 tool call(s) [filter_products], answer 415 chars
```

## 3. Is Dell Inspiron available?

**Expected:** Out of stock

Request body:
```json
{"prompt":"Is the Dell Inspiron available?"}
```

Response (HTTP 200):
```json
{
  "response": "The Dell Inspiron is currently out of stock in our store (priced at INR 60,000 with 16 GB RAM)."
}
```

Server log for this request:
```text
[1247308f] POST /shopping/chat "Is the Dell Inspiron available?"
[1247308f] tool call   → search_product {"productName":"Dell Inspiron"}
[1247308f] tool result ← search_product (1 ms) {"found":true,"product":{"name":"Dell Inspiron","category":"laptop","price":60000,"priceFormatted":"INR 60,000","ramGB":16,"stock":0,"available":false,"availability":"out of stock"}}
[1247308f] agent done: 1 tool call(s) [search_product], answer 95 chars
```

## 4. Recommend an available 16GB laptop within INR 60,000

**Expected:** ASUS Vivobook

Request body:
```json
{"prompt":"I am a software engineering student looking for a laptop within 60000 with at least 16GB RAM. What should I buy from your store?"}
```

Response (HTTP 200):
```json
{
  "response": "Here are the laptops in our store within your budget of ₹60,000 with at least 16GB RAM:\n\n- **ASUS Vivobook**: INR 55,000, 16GB RAM, **In stock** (5 units available).\n- **Dell Inspiron**: INR 60,000, 16GB RAM, **Out of stock**.\n\n**Recommendation:**\nI recommend the **ASUS Vivobook**. It fits comfortably within your budget, meets your 16GB RAM requirement for software engineering tasks, and is currently in stock and ready to buy."
}
```

Server log for this request:
```text
[22a12073] POST /shopping/chat "I am a software engineering student looking for a laptop within 60000 with at least 16GB RAM. What should I buy from you"
[22a12073] tool call   → filter_products {"maxPrice":60000,"category":"laptop","minRamGB":16}
[22a12073] tool result ← filter_products (2 ms) {"found":true,"category":"laptop","filters":{"maxPriceInclusive":60000,"minRamGB":16},"matchCount":2,"availableCount":1,"products":[{"name":"ASUS Vivobook","category":"laptop","price":55000,"priceFormatted":"INR 55,000","ramGB":16,"stock":5,"available":true,"availability":"in stock (5 units)"},{"nam…
[22a12073] agent done: 1 tool call(s) [filter_products], answer 430 chars
```

## 5. Compare ASUS Vivobook with online prices

**Expected:** Internal tool and Tavily; sources; model uncertainty disclosed

Request body:
```json
{"prompt":"Compare the ASUS Vivobook price in your store with online prices."}
```

Response (HTTP 200):
```json
{
  "response": "* **Our store price:** INR 55,000 (16 GB RAM, currently in stock).\n* **Online (Flipkart/Indian Express):** New ASUS Vivobook models with 16 GB RAM generally range from approximately ₹75,990 to ₹1,07,990 online ([Indian Express](https://indianexpress.com/article/technology/laptops/asus-vivobook-zenbook-gaming-v16-laptop-launch-price-9833862/lite), [CashKr](https://www.cashkr.com/articles/asus-vivobook-15-2026-price-in-india)).\n\n*Note: Since our catalogue tracks only the product name and RAM size rather than exact processor and storage configurations, these online comparisons are approximate.*"
}
```

Server log for this request:
```text
[77c76013] POST /shopping/chat "Compare the ASUS Vivobook price in your store with online prices."
[77c76013] tool call   → search_product {"productName":"ASUS Vivobook"}
[77c76013] tool result ← search_product (1 ms) {"found":true,"product":{"name":"ASUS Vivobook","category":"laptop","price":55000,"priceFormatted":"INR 55,000","ramGB":16,"stock":5,"available":true,"availability":"in stock (5 units)"}}
[77c76013] tool call   → tavily_search {"query":"ASUS Vivobook price online India"}
[77c76013] tool result ← tavily_search (2567 ms) {"query":"ASUS Vivobook price online India","follow_up_questions":null,"answer":null,"images":[],"results":[{"url":"https://www.ndtvprofit.com/technology/asus-vivobook-laptop-launched-in-india-price-features-and-availability-12058632","title":"ASUS Vivobook Laptop Launched In India: Price, Features,…
[77c76013] agent done: 2 tool call(s) [search_product, tavily_search], answer 598 chars
```

## 6. Laptop and accessories within INR 60,000

**Expected:** Multiple lookups and budget-aware suggestion

Request body:
```json
{"prompt":"I need a laptop plus a mouse and keyboard, total budget INR 60,000. What can I get?"}
```

Response (HTTP 200):
```json
{
  "response": "You can get the following combination within your INR 60,000 budget:\n\n* **Lenovo IdeaPad** (Laptop, 8 GB RAM): INR 45,000 (In stock)\n* **Logitech Mouse** (Accessory): INR 1,500 (In stock)\n* **Mechanical Keyboard** (Accessory): INR 3,500 (In stock)\n\n**Total:** INR 50,000 (well within your INR 60,000 budget). \n\n*(Note: The Dell Inspiron is also available at INR 60,000, but it is currently out of stock.)* \n\nThis bundle fits your needs because it leaves you with a fully functional setup including a reliable laptop, mouse, and mechanical keyboard while staying INR 10,000 under your maximum budget."
}
```

Server log for this request:
```text
[250c6f47] POST /shopping/chat "I need a laptop plus a mouse and keyboard, total budget INR 60,000. What can I get?"
[250c6f47] tool call   → filter_products {"maxPrice":60000,"category":"laptop"}
[250c6f47] tool call   → filter_products {"category":"accessories","maxPrice":60000}
[250c6f47] tool result ← filter_products (1 ms) {"found":true,"category":"laptop","filters":{"maxPriceInclusive":60000,"minRamGB":null},"matchCount":3,"availableCount":2,"products":[{"name":"Lenovo IdeaPad","category":"laptop","price":45000,"priceFormatted":"INR 45,000","ramGB":8,"stock":8,"available":true,"availability":"in stock (8 units)"},{"n…
[250c6f47] tool result ← filter_products (1 ms) {"found":true,"category":"accessories","filters":{"maxPriceInclusive":60000,"minRamGB":null},"matchCount":2,"availableCount":2,"products":[{"name":"Logitech Mouse","category":"accessories","price":1500,"priceFormatted":"INR 1,500","ramGB":null,"stock":20,"available":true,"availability":"in stock (20…
[250c6f47] tool call   → calculate_bundle {"budget":60000,"items":[{"quantity":1,"productName":"Lenovo IdeaPad"},{"quantity":1,"productName":"Logitech Mouse"},{"productName":"Mechanical Keyboard","quantity":1}]}
[250c6f47] tool result ← calculate_bundle (2 ms) {"complete":true,"lines":[{"name":"Lenovo IdeaPad","quantity":1,"unitPrice":45000,"lineTotal":45000,"stock":8,"enoughStock":true},{"name":"Logitech Mouse","quantity":1,"unitPrice":1500,"lineTotal":1500,"stock":20,"enoughStock":true},{"name":"Mechanical Keyboard","quantity":1,"unitPrice":3500,"lineTo…
[250c6f47] agent done: 3 tool call(s) [filter_products, filter_products, calculate_bundle], answer 599 chars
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
  "response": "An operating system (OS) is the foundational software that manages a computer's hardware and software resources, providing common services for computer programs. It acts as an intermediary between users/applications and the computer hardware (handling things like memory, storage, input/output devices, and process management). Common examples include Windows, macOS, Linux, Android, and iOS."
}
```

Server log for this request:
```text
[b1c2785e] POST /shopping/chat "What is an operating system?"
[b1c2785e] agent done: 0 tool call(s) [none], answer 392 chars
```

## 8. Bonus: bundle total

**Expected:** calculate_bundle: INR 60,000 total, fits budget

Request body:
```json
{"prompt":"What is the combined price of the ASUS Vivobook, Logitech Mouse and Mechanical Keyboard, and does it fit a budget of 60000?"}
```

Response (HTTP 200):
```json
{
  "response": "The combined price of the ASUS Vivobook, Logitech Mouse, and Mechanical Keyboard is INR 60,000. \n\nYes, it fits your budget of INR 60,000 exactly, and all items are currently in stock."
}
```

Server log for this request:
```text
[a45046ec] POST /shopping/chat "What is the combined price of the ASUS Vivobook, Logitech Mouse and Mechanical Keyboard, and does it fit a budget of 600"
[a45046ec] tool call   → calculate_bundle {"budget":60000,"items":[{"productName":"ASUS Vivobook"},{"productName":"Logitech Mouse"},{"productName":"Mechanical Keyboard"}]}
[a45046ec] tool result ← calculate_bundle (0 ms) {"complete":true,"lines":[{"name":"ASUS Vivobook","quantity":1,"unitPrice":55000,"lineTotal":55000,"stock":5,"enoughStock":true},{"name":"Logitech Mouse","quantity":1,"unitPrice":1500,"lineTotal":1500,"stock":20,"enoughStock":true},{"name":"Mechanical Keyboard","quantity":1,"unitPrice":3500,"lineTot…
[a45046ec] agent done: 1 tool call(s) [calculate_bundle], answer 183 chars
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
