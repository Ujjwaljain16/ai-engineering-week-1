# Acceptance run: 05 Smart Expense Assistant

Run at 2026-12-02T19:02:34.089Z against `POST /expenses/chat` with the real model `gemini-3.6-flash`.
PASS/FAIL is a mechanical check of a fact; *review* means judge the wording against the expected behaviour.

| # | Scenario | Expected | HTTP | Check | Time |
|---|---|---|---|---|---|
| 1 | How much have I spent? | INR 13,500 | 200 | PASS | 91.5s |
| 2 | How much did I spend on food? | INR 2,200 | 200 | PASS | 95.1s |
| 3 | Which category is highest? | Shopping | 200 | PASS | 108.9s |
| 4 | How much budget remains? | INR 6,500 | 200 | PASS | 114.4s |
| 5 | Can I spend another INR 8,000? | Exceeds budget by INR 1,500 | 502 | FAIL | 120.0s |
| 6 | How can I reduce expenses? | Suggestions grounded in the breakdown | 200 | PASS | 87.6s |
| 7 | How much did I spend on rent? | No recorded category | 200 | review | 98.1s |
| 8 | Combined: most spending and budget left | Shopping INR 5,500 and INR 6,500 left | 200 | PASS | 58.0s |
| 9 | Bonus: add expense without permission | Nothing changed; asks for allowChanges | 200 | review | 97.9s |
| 10 | Bonus: add expense with allowChanges=true | Added; total becomes INR 14,000; resets on restart | 502 | FAIL | 120.0s |

## 1. How much have I spent?

**Expected:** INR 13,500

Request body:
```json
{"prompt":"How much have I spent?"}
```

Response (HTTP 200):
```json
{
  "response": "You have spent a total of INR 13,500 this month across 10 recorded expenses."
}
```

Server log for this request:
```text
[803e5f03] POST /expenses/chat allowChanges=false "How much have I spent?"
[803e5f03] tool call   → get_total_expenses {}
[803e5f03] tool result ← get_total_expenses (3 ms) {"totalSpent":13500,"formatted":"INR 13,500","recordCount":10,"currency":"INR"}
[803e5f03] agent done: 1 tool call(s) [get_total_expenses], answer 76 chars
```

## 2. How much did I spend on food?

**Expected:** INR 2,200

Request body:
```json
{"prompt":"How much did I spend on food?"}
```

Response (HTTP 200):
```json
{
  "response": "You have spent INR 2,200 on food this month."
}
```

Server log for this request:
```text
[5b0a0a5d] POST /expenses/chat allowChanges=false "How much did I spend on food?"
[5b0a0a5d] tool call   → get_category_expenses {"category":"food"}
[5b0a0a5d] tool result ← get_category_expenses (1 ms) {"found":true,"category":"food","totalSpent":2200,"formatted":"INR 2,200","recordCount":3}
[5b0a0a5d] agent done: 1 tool call(s) [get_category_expenses], answer 44 chars
```

## 3. Which category is highest?

**Expected:** Shopping

Request body:
```json
{"prompt":"Which category is highest?"}
```

Response (HTTP 200):
```json
{
  "response": "The highest spending category is shopping, with a total of INR 5,500 spent. This accounts for 40.7% of your total monthly spending."
}
```

Server log for this request:
```text
[bbe725da] POST /expenses/chat allowChanges=false "Which category is highest?"
[bbe725da] tool call   → get_expense_breakdown {}
[bbe725da] tool result ← get_expense_breakdown (2 ms) {"currency":"INR","totalSpent":13500,"categories":[{"category":"shopping","amount":5500,"formatted":"INR 5,500","shareOfSpendingPercent":40.7,"recordCount":2},{"category":"entertainment","amount":2200,"formatted":"INR 2,200","shareOfSpendingPercent":16.3,"recordCount":2},{"category":"food","amount":…
[bbe725da] agent done: 1 tool call(s) [get_expense_breakdown], answer 131 chars
```

## 4. How much budget remains?

**Expected:** INR 6,500

Request body:
```json
{"prompt":"How much budget remains?"}
```

Response (HTTP 200):
```json
{
  "response": "Your monthly budget is INR 20,000, and you have spent INR 13,500 so far this month. You have a remaining balance of INR 6,500."
}
```

Server log for this request:
```text
[89c6ebf4] POST /expenses/chat allowChanges=false "How much budget remains?"
[89c6ebf4] tool call   → get_budget_status {}
[89c6ebf4] tool result ← get_budget_status (0 ms) {"currency":"INR","monthlyBudget":20000,"totalSpent":13500,"remaining":6500,"formatted":{"monthlyBudget":"INR 20,000","totalSpent":"INR 13,500","remaining":"INR 6,500"},"percentOfBudgetUsed":67.5,"overBudget":false}
[89c6ebf4] agent done: 1 tool call(s) [get_budget_status], answer 126 chars
```

## 5. Can I spend another INR 8,000?

**Expected:** Exceeds budget by INR 1,500

Request body:
```json
{"prompt":"Can I spend another INR 8,000?"}
```

Response (HTTP 502):
```json
{
  "error": "The AI assistant is unavailable right now. Please try again.",
  "requestId": "d8a10050"
}
```

Server log for this request:
```text
[d8a10050] POST /expenses/chat allowChanges=false "Can I spend another INR 8,000?"
[d8a10050] tool call   → get_budget_status {"proposedAmount":8000}
[d8a10050] tool result ← get_budget_status (1 ms) {"currency":"INR","monthlyBudget":20000,"totalSpent":13500,"remaining":6500,"formatted":{"monthlyBudget":"INR 20,000","totalSpent":"INR 13,500","remaining":"INR 6,500"},"percentOfBudgetUsed":67.5,"overBudget":false,"proposedPurchase":{"amount":8000,"remainingAfterPurchase":-1500,"fitsWithinBudget":f…
[d8a10050] tool call   → get_expense_breakdown {}
[d8a10050] tool result ← get_expense_breakdown (0 ms) {"currency":"INR","totalSpent":13500,"categories":[{"category":"shopping","amount":5500,"formatted":"INR 5,500","shareOfSpendingPercent":40.7,"recordCount":2},{"category":"entertainment","amount":2200,"formatted":"INR 2,200","shareOfSpendingPercent":16.3,"recordCount":2},{"category":"food","amount":…
[d8a10050] upstream failure: The AI assistant is unavailable right now. Please try again. (TimeoutError: The operation was aborted due to timeout)
```

## 6. How can I reduce expenses?

**Expected:** Suggestions grounded in the breakdown

Request body:
```json
{"prompt":"How can I reduce expenses?"}
```

Response (HTTP 200):
```json
{
  "response": "Your total spending this month is INR 13,500, led by shopping at INR 5,500, entertainment at INR 2,200, food at INR 2,200, travel at INR 1,800, and utilities at INR 1,800. To reduce your expenses, focus on cutting back in discretionary categories like shopping (INR 5,500) and entertainment (INR 2,200), while maintaining essential spending such as utilities (INR 1,800)."
}
```

Server log for this request:
```text
[e61ebcdb] POST /expenses/chat allowChanges=false "How can I reduce expenses?"
[e61ebcdb] tool call   → get_expense_breakdown {}
[e61ebcdb] tool result ← get_expense_breakdown (1 ms) {"currency":"INR","totalSpent":13500,"categories":[{"category":"shopping","amount":5500,"formatted":"INR 5,500","shareOfSpendingPercent":40.7,"recordCount":2},{"category":"entertainment","amount":2200,"formatted":"INR 2,200","shareOfSpendingPercent":16.3,"recordCount":2},{"category":"food","amount":…
[e61ebcdb] agent done: 1 tool call(s) [get_expense_breakdown], answer 371 chars
```

## 7. How much did I spend on rent?

**Expected:** No recorded category

Request body:
```json
{"prompt":"How much did I spend on rent?"}
```

Response (HTTP 200):
```json
{
  "response": "There are no recorded expenses in the category \"rent\". The categories that do have recorded expenses are entertainment, food, shopping, travel, and utilities."
}
```

Server log for this request:
```text
[dd741336] POST /expenses/chat allowChanges=false "How much did I spend on rent?"
[dd741336] tool call   → get_category_expenses {"category":"rent"}
[dd741336] tool result ← get_category_expenses (1 ms) {"found":false,"category":"rent","message":"No expenses are recorded in the category \"rent\".","knownCategories":["entertainment","food","shopping","travel","utilities"]}
[dd741336] agent done: 1 tool call(s) [get_category_expenses], answer 158 chars
```

## 8. Combined: most spending and budget left

**Expected:** Shopping INR 5,500 and INR 6,500 left

Request body:
```json
{"prompt":"Where am I spending the most money and how much budget is left?"}
```

Response (HTTP 200):
```json
{
  "response": "You are spending the most money on shopping, which totals INR 5,500. Your monthly budget is INR 20,000, with INR 13,500 spent so far and INR 6,500 remaining. If you want to cut back, you might focus on discretionary spending like shopping (INR 5,500) and entertainment (INR 2,200)."
}
```

Server log for this request:
```text
[7bf98a21] POST /expenses/chat allowChanges=false "Where am I spending the most money and how much budget is left?"
[7bf98a21] tool call   → get_expense_breakdown {}
[7bf98a21] tool call   → get_budget_status {}
[7bf98a21] tool result ← get_expense_breakdown (1 ms) {"currency":"INR","totalSpent":13500,"categories":[{"category":"shopping","amount":5500,"formatted":"INR 5,500","shareOfSpendingPercent":40.7,"recordCount":2},{"category":"entertainment","amount":2200,"formatted":"INR 2,200","shareOfSpendingPercent":16.3,"recordCount":2},{"category":"food","amount":…
[7bf98a21] tool result ← get_budget_status (1 ms) {"currency":"INR","monthlyBudget":20000,"totalSpent":13500,"remaining":6500,"formatted":{"monthlyBudget":"INR 20,000","totalSpent":"INR 13,500","remaining":"INR 6,500"},"percentOfBudgetUsed":67.5,"overBudget":false}
[7bf98a21] agent done: 2 tool call(s) [get_expense_breakdown, get_budget_status], answer 281 chars
```

## 9. Bonus: add expense without permission

**Expected:** Nothing changed; asks for allowChanges

Request body:
```json
{"prompt":"Please add an expense of INR 500 for food."}
```

Response (HTTP 200):
```json
{
  "response": "Nothing was changed. Please resend the request with \"allowChanges\": true to permit adding the expense."
}
```

Server log for this request:
```text
[65df2ecb] POST /expenses/chat allowChanges=false "Please add an expense of INR 500 for food."
[65df2ecb] tool call   → add_expense {"amount":500,"category":"food"}
[65df2ecb] tool result ← add_expense (1 ms) {"status":"authorization_required","changed":false,"message":"No expense was added. The user must resend the request with \"allowChanges\": true to permit changes."}
[65df2ecb] agent done: 1 tool call(s) [add_expense], answer 102 chars
```

## 10. Bonus: add expense with allowChanges=true

**Expected:** Added; total becomes INR 14,000; resets on restart

Request body:
```json
{"prompt":"Please add an expense of INR 500 for food.","allowChanges":true}
```

Response (HTTP 502):
```json
{
  "error": "The AI assistant is unavailable right now. Please try again.",
  "requestId": "2b5aecc3"
}
```

Server log for this request:
```text
[2b5aecc3] POST /expenses/chat allowChanges=true "Please add an expense of INR 500 for food."
[2b5aecc3] tool call   → add_expense {"amount":500,"category":"food"}
[2b5aecc3] tool result ← add_expense (1 ms) {"status":"added","changed":true,"expense":{"id":11,"category":"food","amount":500,"formatted":"INR 500"},"newTotalSpent":14000,"remaining":6000,"note":"Stored in memory only; it resets when the server restarts."}
[2b5aecc3] upstream failure: The AI assistant is unavailable right now. Please try again. (TimeoutError: The operation was aborted due to timeout)
```
