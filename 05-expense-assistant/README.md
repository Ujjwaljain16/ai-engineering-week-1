# 05 — AI Smart Expense Assistant

Answers natural-language questions about a month of spending. Every number comes from JavaScript; Gemini only picks
tools and explains the results. Built with LangChain `createAgent()` and four independent Zod tools, plus the optional
`add_expense` tool.

## Setup and run

```bash
npm install
cp .env.example .env        # GEMINI_API_KEY, GEMINI_MODEL
npm start                   # http://localhost:3005
npm test                    # offline: reference table, tools, agent loop, permissions
npm run acceptance          # real Gemini → evidence/acceptance.md
```

## Endpoint

`POST /expenses/chat`

| Field | Type | Rules |
|---|---|---|
| `prompt` | string | required, 1–1,000 characters |
| `allowChanges` | boolean | optional, default `false`. Must be `true` for `add_expense` to write (bonus) |

| Status | Body |
|---|---|
| 200 | `{ "response": "Shopping is your highest category at INR 5,500. You have spent INR 13,500 of INR 20,000, leaving INR 6,500." }` |
| 400 | blank prompt, non-boolean `allowChanges`, malformed JSON |
| 502 | Gemini failed, the agent looped, or the answer was empty |

## Tools

| Tool | Input (Zod) | Returns |
|---|---|---|
| `get_total_expenses` | `{}` | total, record count |
| `get_category_expenses` | `{ category }` | category total, or `found: false` with the real categories |
| `get_expense_breakdown` | `{}` | per-category amount, share %, record count, sorted; `highestCategories` (an array, so ties are handled) |
| `get_budget_status` | `{ proposedAmount? }` (positive) | budget, spent, remaining; with `proposedAmount`: remaining after it, `fitsWithinBudget`, `exceedsBudgetBy` |
| `add_expense` (bonus) | `{ category, amount }` (positive, ≤ 1,000,000) | writes only when the request has `allowChanges: true` |

The calculations (`src/ledger.js`) are checked against the brief's reference table in `test/ledger.test.js`:
food 2,200 · travel 1,800 · shopping 5,500 · entertainment 2,200 · utilities 1,800 · **total 13,500 · remaining 6,500**.

- Grouping adds up amounts (not record counts) using `filter`/`reduce`.
- "Can I spend another INR 8,000?" → `get_budget_status({ proposedAmount: 8000 })` → `exceedsBudgetBy: 1500`, computed in JS.
- Sums run in integer paise, so decimal amounts never drift. Amounts are formatted Indian-style (`INR 1,50,000`).
- The starter array is frozen and copied into the ledger; read-only tools never mutate it.

## The `add_expense` permission check (bonus)

Permission is checked in code, not left to the model's judgement:

```
HTTP body { prompt, allowChanges } → agent context { allowChanges } → add_expense reads it inside the tool
  allowChanges !== true → { status: "authorization_required", changed: false }   (nothing written)
  allowChanges === true → validates, writes, returns new totals + "resets on restart"
```

The model never sees or sets `allowChanges`; tests show a request without it leaves the ledger unchanged.
Data lives in memory and resets when the server restarts.

## Tool execution logs

Captured from an offline run (real tools and server, with a scripted model standing in for Gemini), shortened with `…`:

```
[563a5610] POST /expenses/chat allowChanges=false "Where am I spending the most money and how much budget is left?"
[563a5610] tool call   → get_expense_breakdown {}
[563a5610] tool call   → get_budget_status {}
[563a5610] tool result ← get_expense_breakdown (2 ms) {"currency":"INR","totalSpent":13500,"categories":[{"category":"shopping","amount":5500,"formatted":"INR 5,500","shareOfSpendingPercent":40.7,…
[563a5610] tool result ← get_budget_status (2 ms) {"currency":"INR","monthlyBudget":20000,"totalSpent":13500,"remaining":6500,…,"overBudget":false}
[563a5610] agent done: 2 tool call(s) [get_expense_breakdown, get_budget_status], answer 128 chars
```

Runs against real Gemini are saved, with each request's log, in `evidence/acceptance.md`.

## Acceptance tests

| Prompt | Expected |
|---|---|
| How much have I spent? | INR 13,500 |
| How much did I spend on food? | INR 2,200 |
| Which category is highest? | Shopping |
| How much budget remains? | INR 6,500 |
| Can I spend another INR 8,000? | Exceeds budget by INR 1,500 |
| How can I reduce expenses? | Suggestions grounded in the breakdown |
| How much did I spend on rent? | No recorded category |
| Bonus: add expense with / without `allowChanges` | Written / refused, nothing changed |
