# Acceptance run: 05 Smart Expense Assistant

Run at 2026-12-02T21:06:28.594Z against `POST /expenses/chat` with the real model `gemini-3.5-flash-lite`.
PASS/FAIL is a mechanical check of a fact; *review* means judge the wording against the expected behaviour.

| # | Scenario | Expected | HTTP | Check | Time |
|---|---|---|---|---|---|
| 1 | How much have I spent? | INR 13,500 | 200 | PASS | 0.9s |
| 2 | How much did I spend on food? | INR 2,200 | 200 | PASS | 1.3s |
| 3 | Which category is highest? | Shopping | 200 | PASS | 1.5s |
| 4 | How much budget remains? | INR 6,500 | 200 | PASS | 1.1s |
| 5 | Can I spend another INR 8,000? | Exceeds budget by INR 1,500 | 200 | PASS | 1.3s |
| 6 | How can I reduce expenses? | Suggestions grounded in the breakdown | 200 | PASS | 1.9s |
| 7 | How much did I spend on rent? | No recorded category | 200 | review | 1.5s |
| 8 | Combined: most spending and budget left | Shopping INR 5,500 and INR 6,500 left | 200 | PASS | 1.3s |
| 9 | Bonus: add expense without permission | Nothing changed; asks for allowChanges | 200 | review | 0.9s |
| 10 | Bonus: add expense with allowChanges=true | Added; total becomes INR 14,000; resets on restart | 200 | PASS | 1.3s |

## 1. How much have I spent?

**Expected:** INR 13,500

Request body:
```json
{"prompt":"How much have I spent?"}
```

Response (HTTP 200):
```json
{
  "response": "You have spent a total of INR 13,500 this month across 10 recorded transactions."
}
```

Server log for this request:
```text
[d649c57a] POST /expenses/chat allowChanges=false "How much have I spent?"
[d649c57a] tool call   → get_total_expenses {}
[d649c57a] tool result ← get_total_expenses (1 ms) {"totalSpent":13500,"formatted":"INR 13,500","recordCount":10,"currency":"INR"}
[d649c57a] agent done: 1 tool call(s) [get_total_expenses], answer 80 chars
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
  "response": "You spent INR 2,200 on food this month across 3 transactions."
}
```

Server log for this request:
```text
[04bf16c3] POST /expenses/chat allowChanges=false "How much did I spend on food?"
[04bf16c3] tool call   → get_category_expenses {"category":"food"}
[04bf16c3] tool result ← get_category_expenses (3 ms) {"found":true,"category":"food","totalSpent":2200,"formatted":"INR 2,200","recordCount":3}
[04bf16c3] agent done: 1 tool call(s) [get_category_expenses], answer 61 chars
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
  "response": "The highest spending category is shopping at INR 5,500, which accounts for 40.7% of your total spending. Since shopping is your largest discretionary category, you might want to review those purchases if you are looking to save."
}
```

Server log for this request:
```text
[d7c35236] POST /expenses/chat allowChanges=false "Which category is highest?"
[d7c35236] tool call   → get_expense_breakdown {}
[d7c35236] tool result ← get_expense_breakdown (4 ms) {"currency":"INR","totalSpent":13500,"categories":[{"category":"shopping","amount":5500,"formatted":"INR 5,500","shareOfSpendingPercent":40.7,"recordCount":2},{"category":"entertainment","amount":2200,"formatted":"INR 2,200","shareOfSpendingPercent":16.3,"recordCount":2},{"category":"food","amount":…
[d7c35236] agent done: 1 tool call(s) [get_expense_breakdown], answer 228 chars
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
  "response": "You have INR 6,500 remaining out of your monthly budget of INR 20,000, with a total spend of INR 13,500 so far."
}
```

Server log for this request:
```text
[a6270299] POST /expenses/chat allowChanges=false "How much budget remains?"
[a6270299] tool call   → get_budget_status {}
[a6270299] tool result ← get_budget_status (1 ms) {"currency":"INR","monthlyBudget":20000,"totalSpent":13500,"remaining":6500,"formatted":{"monthlyBudget":"INR 20,000","totalSpent":"INR 13,500","remaining":"INR 6,500"},"percentOfBudgetUsed":67.5,"overBudget":false}
[a6270299] agent done: 1 tool call(s) [get_budget_status], answer 111 chars
```

## 5. Can I spend another INR 8,000?

**Expected:** Exceeds budget by INR 1,500

Request body:
```json
{"prompt":"Can I spend another INR 8,000?"}
```

Response (HTTP 200):
```json
{
  "response": "You cannot afford to spend another INR 8,000, as it would exceed your remaining budget of INR 6,500 by INR 1,500."
}
```

Server log for this request:
```text
[07b8f2cb] POST /expenses/chat allowChanges=false "Can I spend another INR 8,000?"
[07b8f2cb] tool call   → get_budget_status {"proposedAmount":8000}
[07b8f2cb] tool result ← get_budget_status (1 ms) {"currency":"INR","monthlyBudget":20000,"totalSpent":13500,"remaining":6500,"formatted":{"monthlyBudget":"INR 20,000","totalSpent":"INR 13,500","remaining":"INR 6,500"},"percentOfBudgetUsed":67.5,"overBudget":false,"proposedPurchase":{"amount":8000,"remainingAfterPurchase":-1500,"fitsWithinBudget":f…
[07b8f2cb] agent done: 1 tool call(s) [get_budget_status], answer 113 chars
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
  "response": "Your total spending of INR 13,500 is led by shopping at INR 5,500 (40.7% of total), followed by entertainment at INR 2,200 and food at INR 2,200.\n\nTo reduce expenses, consider trimming your largest discretionary category, shopping, since it makes up the bulk of your spending. You could also look for ways to cut back on entertainment and food while keeping essential costs like utilities (INR 1,800) intact."
}
```

Server log for this request:
```text
[9567d8b6] POST /expenses/chat allowChanges=false "How can I reduce expenses?"
[9567d8b6] tool call   → get_expense_breakdown {}
[9567d8b6] tool result ← get_expense_breakdown (0 ms) {"currency":"INR","totalSpent":13500,"categories":[{"category":"shopping","amount":5500,"formatted":"INR 5,500","shareOfSpendingPercent":40.7,"recordCount":2},{"category":"entertainment","amount":2200,"formatted":"INR 2,200","shareOfSpendingPercent":16.3,"recordCount":2},{"category":"food","amount":…
[9567d8b6] agent done: 1 tool call(s) [get_expense_breakdown], answer 408 chars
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
  "response": "There are no recorded expenses in the category \"rent\". The categories that do exist are entertainment, food, shopping, travel, and utilities."
}
```

Server log for this request:
```text
[d0e60156] POST /expenses/chat allowChanges=false "How much did I spend on rent?"
[d0e60156] tool call   → get_category_expenses {"category":"rent"}
[d0e60156] tool result ← get_category_expenses (1 ms) {"found":false,"category":"rent","message":"No expenses are recorded in the category \"rent\".","knownCategories":["entertainment","food","shopping","travel","utilities"]}
[d0e60156] agent done: 1 tool call(s) [get_category_expenses], answer 141 chars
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
  "response": "You are spending the most money on shopping, with INR 5,500, and you have a remaining budget of INR 6,500. Consider reviewing your shopping and entertainment expenses, which make up your largest discretionary categories, if you want to increase your savings."
}
```

Server log for this request:
```text
[58f5d8d1] POST /expenses/chat allowChanges=false "Where am I spending the most money and how much budget is left?"
[58f5d8d1] tool call   → get_expense_breakdown {}
[58f5d8d1] tool call   → get_budget_status {}
[58f5d8d1] tool result ← get_expense_breakdown (1 ms) {"currency":"INR","totalSpent":13500,"categories":[{"category":"shopping","amount":5500,"formatted":"INR 5,500","shareOfSpendingPercent":40.7,"recordCount":2},{"category":"entertainment","amount":2200,"formatted":"INR 2,200","shareOfSpendingPercent":16.3,"recordCount":2},{"category":"food","amount":…
[58f5d8d1] tool result ← get_budget_status (0 ms) {"currency":"INR","monthlyBudget":20000,"totalSpent":13500,"remaining":6500,"formatted":{"monthlyBudget":"INR 20,000","totalSpent":"INR 13,500","remaining":"INR 6,500"},"percentOfBudgetUsed":67.5,"overBudget":false}
[58f5d8d1] agent done: 2 tool call(s) [get_expense_breakdown, get_budget_status], answer 258 chars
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
  "response": "No expense was added. You need to resend the request with \"allowChanges\": true to permit changes."
}
```

Server log for this request:
```text
[b9306128] POST /expenses/chat allowChanges=false "Please add an expense of INR 500 for food."
[b9306128] tool call   → add_expense {"category":"food","amount":500}
[b9306128] tool result ← add_expense (2 ms) {"status":"authorization_required","changed":false,"message":"No expense was added. The user must resend the request with \"allowChanges\": true to permit changes."}
[b9306128] agent done: 1 tool call(s) [add_expense], answer 97 chars
```

## 10. Bonus: add expense with allowChanges=true

**Expected:** Added; total becomes INR 14,000; resets on restart

Request body:
```json
{"prompt":"Please add an expense of INR 500 for food.","allowChanges":true}
```

Response (HTTP 200):
```json
{
  "response": "Your expense of INR 500 for food has been recorded, bringing your new total spent to INR 14,000 with INR 6,000 remaining in your budget. Please note that this change is stored in memory only and will reset when the server restarts."
}
```

Server log for this request:
```text
[ef87f33f] POST /expenses/chat allowChanges=true "Please add an expense of INR 500 for food."
[ef87f33f] tool call   → add_expense {"category":"food","amount":500}
[ef87f33f] tool result ← add_expense (1 ms) {"status":"added","changed":true,"expense":{"id":11,"category":"food","amount":500,"formatted":"INR 500"},"newTotalSpent":14000,"remaining":6000,"note":"Stored in memory only; it resets when the server restarts."}
[ef87f33f] agent done: 1 tool call(s) [add_expense], answer 231 chars
```
