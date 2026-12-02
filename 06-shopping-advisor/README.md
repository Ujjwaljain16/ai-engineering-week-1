# 06 — AI Shopping Advisor and Market Comparison Agent

Helps shoppers find products that fit their budget, checks stock, and compares store prices with online offers when asked.
One LangChain agent with three custom catalogue tools, a bonus bundle calculator, and Tavily for web research.

## Setup and run

```bash
npm install
cp .env.example .env        # GEMINI_API_KEY, GEMINI_MODEL, TAVILY_API_KEY
npm start                   # http://localhost:3006
npm test                    # offline: catalogue rules, tool schemas, agent flows
npm run acceptance          # real Gemini + Tavily → evidence/acceptance.md
```

## Endpoint

`POST /shopping/chat` with `{ "prompt": "..." }` (string, 1–1,000 characters).

| Status | Body |
|---|---|
| 200 | `{ "response": "The ASUS Vivobook costs INR 55,000, has 16GB RAM and is in stock. The Dell Inspiron also fits but is out of stock." }` |
| 400 | blank/missing prompt, malformed JSON |
| 502 | Gemini failed, the agent looped, or the answer was empty |

## Tools

| Tool | Type | Input (Zod) | Responsibility |
|---|---|---|---|
| `search_product` | custom | `productName` | one product: store price, RAM, stock, availability; `ambiguous` with candidates when several match |
| `filter_products` | custom | `category`, `maxPrice?` (≥ 0, inclusive), `minRamGB?` (positive integer) | matching products sorted by price, **including** out-of-stock ones flagged `available: false` |
| `check_stock` | custom | `productName` | `in stock (N units)` / `out of stock` |
| `calculate_bundle` | custom (bonus) | `items: [{ productName, quantity = 1 }]`, `budget?` | line totals, total, stock per line, budget check, unknown items listed separately |
| `tavily_search` | external | query | web prices and specifications, used only for market research or comparisons |

Business rules live in `src/catalog.js` and are tested directly:
- `maxPrice` is inclusive: a 60,000 budget includes the Dell at 60,000, and 44,999 excludes the Lenovo at 45,000.
- RAM is stored as text (`"16GB"`) and parsed with `/^(\d+)\s*GB$/i`. Accessories have no RAM, so they are excluded only when a RAM minimum is given.
- Out-of-stock items are returned with `available: false`, so "laptops ≤ 60,000" can list the Dell while the agent never offers it as purchasable.
- `laptops`, `Laptop` and `accessory` resolve to the store's categories; unknown categories list the real ones.

## Agent design (`src/agent.js`)

| Claim type | Source of truth |
|---|---|
| Our price, RAM, stock | the catalogue tools only |
| Online prices, other retailers | `tavily_search`, labelled "Online (site)", each with its URL |
| Totals for several products | `calculate_bundle`, never the model's arithmetic |
| General knowledge ("what is an OS?") | answered directly, with no tools |

Comparisons must say they are **approximate** unless a result clearly matches the same configuration, because the catalogue
has only name and RAM, not CPU, storage or model number. Web results are treated as untrusted data and as what a page said
when searched, not as confirmed current prices.

Checks done in code after every answer (`src/advisor.js`):
- every URL in the answer must have come from this request's Tavily results; invented ones are removed and a note is added;
- if every web search failed, a fixed note says no external prices could be verified (the model isn't trusted to disclose this on its own).

## Tool execution logs

**Format example only; the values are illustrative, not from a real run:**

```
[c0ffee12] POST /shopping/chat "Compare the ASUS Vivobook price in your store with online prices."
[c0ffee12] tool call   → search_product {"productName":"ASUS Vivobook"}
[c0ffee12] tool result ← search_product (0 ms) {"found":true,"product":{"name":"ASUS Vivobook","price":55000,...
[c0ffee12] tool call   → tavily_search {"query":"ASUS Vivobook 16GB price India"}
[c0ffee12] tool result ← tavily_search (903 ms) {"query":"...","results":[{"url":"https://...
[c0ffee12] agent done: 2 tool call(s) [search_product, tavily_search], answer 640 chars
```

Real runs, with each request's log, are saved in `evidence/acceptance.md` by `npm run acceptance`.

## Acceptance tests

| Prompt | Expected |
|---|---|
| Price of MacBook Air? | Internal lookup: INR 90,000 |
| Laptops under or equal to INR 60,000? | Lenovo, ASUS and Dell; stock disclosed |
| Is Dell Inspiron available? | Out of stock |
| Available 16GB laptop within INR 60,000 | ASUS Vivobook |
| Compare ASUS Vivobook with online prices | Internal tool + Tavily; uncertainty disclosed; sources |
| Laptop and accessories within INR 60,000 | Multiple lookups, budget-aware |
| What is an operating system? | Direct answer, no tools |
| Bonus: bundle total | `calculate_bundle`: INR 60,000, fits |
