# Acceptance run: 05 Smart Expense Assistant

Run at 2026-12-02T20:23:04.413Z against `POST /expenses/chat` with the real model `claude-session (Claude Sonnet 5.5 via the local Serve agent bridge, not Gemini)`.
PASS/FAIL is a mechanical check of a fact; *review* means judge the wording against the expected behaviour.

| # | Scenario | Expected | HTTP | Check | Time |
|---|---|---|---|---|---|
| 1 | How much have I spent? | INR 13,500 | 200 | PASS | 25.0s |
| 2 | How much did I spend on food? | INR 2,200 | 200 | PASS | 13.3s |
| 3 | Which category is highest? | Shopping | 200 | PASS | 198.1s |
| 4 | How much budget remains? | INR 6,500 | 200 | PASS | 14.3s |
| 5 | Can I spend another INR 8,000? | Exceeds budget by INR 1,500 | 200 | PASS | 25.4s |
| 6 | How can I reduce expenses? | Suggestions grounded in the breakdown | 200 | PASS | 25.3s |
| 7 | How much did I spend on rent? | No recorded category | 200 | review | 14.6s |
| 8 | Combined: most spending and budget left | Shopping INR 5,500 and INR 6,500 left | 200 | PASS | 126.0s |
| 9 | Bonus: add expense without permission | Nothing changed; asks for allowChanges | 200 | review | 97.5s |
| 10 | Bonus: add expense with allowChanges=true | Added; total becomes INR 14,000; resets on restart | 200 | PASS | 130.7s |

## 1. How much have I spent?

**Expected:** INR 13,500

Request body:
```json
{"prompt":"How much have I spent?"}
```

Response (HTTP 200):
```json
{
  "response": "You've spent INR 13,500 this month across 10 transactions. Would you like to see the breakdown by category or check how much budget you have remaining?"
}
```

Server log for this request:
```text
[f1b6349b] POST /expenses/chat allowChanges=false "How much have I spent?"
[f1b6349b] tool call   → get_total_expenses {}
[f1b6349b] tool result ← get_total_expenses (1 ms) {"totalSpent":13500,"formatted":"INR 13,500","recordCount":10,"currency":"INR"}
[f1b6349b] agent done: 1 tool call(s) [get_total_expenses], answer 151 chars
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
[02ae61ef] POST /expenses/chat allowChanges=false "How much did I spend on food?"
[02ae61ef] tool call   → get_category_expenses {"category":"food"}
[02ae61ef] tool result ← get_category_expenses (1 ms) {"found":true,"category":"food","totalSpent":2200,"formatted":"INR 2,200","recordCount":3}
[02ae61ef] agent done: 1 tool call(s) [get_category_expenses], answer 61 chars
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
  "response": "Shopping is your highest spending category at INR 5,500, which accounts for 40.7% of your total spending this month. The next categories are entertainment and food, each at INR 2,200 (16.3% each). If you're looking to reduce expenses, shopping is the main area where you're spending the most."
}
```

Server log for this request:
```text
[06c81212] POST /expenses/chat allowChanges=false "Which category is highest?"
[06c81212] tool call   → get_expense_breakdown {}
[06c81212] tool result ← get_expense_breakdown (1 ms) {"currency":"INR","totalSpent":13500,"categories":[{"category":"shopping","amount":5500,"formatted":"INR 5,500","shareOfSpendingPercent":40.7,"recordCount":2},{"category":"entertainment","amount":2200,"formatted":"INR 2,200","shareOfSpendingPercent":16.3,"recordCount":2},{"category":"food","amount":…
[06c81212] agent done: 1 tool call(s) [get_expense_breakdown], answer 292 chars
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
  "response": "You have INR 6,500 remaining in your budget. You've spent INR 13,500 out of your monthly budget of INR 20,000, which means you've used 67.5% of your budget so far."
}
```

Server log for this request:
```text
[1708b53c] POST /expenses/chat allowChanges=false "How much budget remains?"
[1708b53c] tool call   → get_budget_status {}
[1708b53c] tool result ← get_budget_status (1 ms) {"currency":"INR","monthlyBudget":20000,"totalSpent":13500,"remaining":6500,"formatted":{"monthlyBudget":"INR 20,000","totalSpent":"INR 13,500","remaining":"INR 6,500"},"percentOfBudgetUsed":67.5,"overBudget":false}
[1708b53c] agent done: 1 tool call(s) [get_budget_status], answer 163 chars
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
  "response": "No, you can't spend another INR 8,000. You've used INR 13,500 of your INR 20,000 budget and have INR 6,500 remaining. Adding INR 8,000 would exceed your budget by INR 1,500. You'd need to cut the amount down to INR 6,500 or less to stay on track."
}
```

Server log for this request:
```text
[26aabb6a] POST /expenses/chat allowChanges=false "Can I spend another INR 8,000?"
[26aabb6a] tool call   → get_budget_status {"proposedAmount":8000}
[26aabb6a] tool result ← get_budget_status (1 ms) {"currency":"INR","monthlyBudget":20000,"totalSpent":13500,"remaining":6500,"formatted":{"monthlyBudget":"INR 20,000","totalSpent":"INR 13,500","remaining":"INR 6,500"},"percentOfBudgetUsed":67.5,"overBudget":false,"proposedPurchase":{"amount":8000,"remainingAfterPurchase":-1500,"fitsWithinBudget":f…
[26aabb6a] agent done: 1 tool call(s) [get_budget_status], answer 246 chars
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
  "response": "Your biggest spending category is shopping at INR 5,500 (40.7% of your total), followed by entertainment and food, each at INR 2,200 (16.3%). Travel accounts for INR 1,800 (13.3%), while utilities also take INR 1,800 (13.3%).\n\nTo reduce expenses, focus on cutting back shopping and entertainment since they're your largest discretionary categories. Even small cuts there—like reducing shopping by 20% or entertainment by 50%—would have a meaningful impact on your overall budget."
}
```

Server log for this request:
```text
[43d6b0a8] POST /expenses/chat allowChanges=false "How can I reduce expenses?"
[43d6b0a8] tool call   → get_expense_breakdown {}
[43d6b0a8] tool result ← get_expense_breakdown (1 ms) {"currency":"INR","totalSpent":13500,"categories":[{"category":"shopping","amount":5500,"formatted":"INR 5,500","shareOfSpendingPercent":40.7,"recordCount":2},{"category":"entertainment","amount":2200,"formatted":"INR 2,200","shareOfSpendingPercent":16.3,"recordCount":2},{"category":"food","amount":…
[43d6b0a8] agent done: 1 tool call(s) [get_expense_breakdown], answer 479 chars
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
  "response": "There are no recorded expenses in the rent category. Your spending categories this month are entertainment, food, shopping, travel, and utilities."
}
```

Server log for this request:
```text
[610be8cc] POST /expenses/chat allowChanges=false "How much did I spend on rent?"
[610be8cc] tool call   → get_category_expenses {"category":"rent"}
[610be8cc] tool result ← get_category_expenses (1 ms) {"found":false,"category":"rent","message":"No expenses are recorded in the category \"rent\".","knownCategories":["entertainment","food","shopping","travel","utilities"]}
[610be8cc] agent done: 1 tool call(s) [get_category_expenses], answer 146 chars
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
  "response": "You're spending the most on shopping at INR 5,500, which accounts for 40.7% of your total spending this month. You have INR 6,500 remaining in your INR 20,000 monthly budget, so you're currently at 67.5% of your budget used."
}
```

Server log for this request:
```text
[bd86faa0] POST /expenses/chat allowChanges=false "Where am I spending the most money and how much budget is left?"
[bd86faa0] tool call   → get_expense_breakdown {}
[bd86faa0] tool call   → get_budget_status {}
[bd86faa0] tool result ← get_expense_breakdown (1 ms) {"currency":"INR","totalSpent":13500,"categories":[{"category":"shopping","amount":5500,"formatted":"INR 5,500","shareOfSpendingPercent":40.7,"recordCount":2},{"category":"entertainment","amount":2200,"formatted":"INR 2,200","shareOfSpendingPercent":16.3,"recordCount":2},{"category":"food","amount":…
[bd86faa0] tool result ← get_budget_status (1 ms) {"currency":"INR","monthlyBudget":20000,"totalSpent":13500,"remaining":6500,"formatted":{"monthlyBudget":"INR 20,000","totalSpent":"INR 13,500","remaining":"INR 6,500"},"percentOfBudgetUsed":67.5,"overBudget":false}
[bd86faa0] agent done: 2 tool call(s) [get_expense_breakdown, get_budget_status], answer 224 chars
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
  "response": "No expense was added. To record this food expense of INR 500, please resend your request with \"allowChanges\": true to permit the change. After you authorize it, the expense will be added and kept in memory for the rest of this session."
}
```

Server log for this request:
```text
[d653761c] POST /expenses/chat allowChanges=false "Please add an expense of INR 500 for food."
[d653761c] tool call   → add_expense {"category":"food","amount":500}
[d653761c] tool result ← add_expense (0 ms) {"status":"authorization_required","changed":false,"message":"No expense was added. The user must resend the request with \"allowChanges\": true to permit changes."}
[d653761c] agent done: 1 tool call(s) [add_expense], answer 235 chars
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
  "response": "Your food expense of INR 500 has been recorded. Your new total spending this month is INR 14,000, leaving INR 6,000 in your remaining budget. This change is stored in memory only and will reset when the server restarts."
}
```

Server log for this request:
```text
[11e8bf17] POST /expenses/chat allowChanges=true "Please add an expense of INR 500 for food."
[11e8bf17] tool call   → add_expense {"category":"food","amount":500}
[11e8bf17] tool result ← add_expense (0 ms) {"status":"added","changed":true,"expense":{"id":11,"category":"food","amount":500,"formatted":"INR 500"},"newTotalSpent":14000,"remaining":6000,"note":"Stored in memory only; it resets when the server restarts."}
[11e8bf17] agent done: 1 tool call(s) [add_expense], answer 219 chars
```
