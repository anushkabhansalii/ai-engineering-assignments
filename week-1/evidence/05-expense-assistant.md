# Week 1 / 05 Expense Assistant: live evidence

Recorded 2026-12-17 21:11 IST against the real running server (live Gemini). API keys were supplied as environment variables and are not shown.

### 1. 1. Total -> INR 13,500

`POST /expenses/chat` · expected **200**, got **200** · 8.8s · **PASS** (status)

Request:
```json
{"prompt":"How much have I spent?"}
```

Response:
```json
{
  "response": "You have spent a total of INR 13,500 this month."
}
```

Server log:
```
[tool] get_total_expenses({}) -> {"currency":"INR","totalSpent":13500,"numberOfExpenses":10}
[agent] model requested get_total_expenses({})
[agent] tool get_total_expenses returned {"currency":"INR","totalSpent":13500,"numberOfExpenses":10}
```

### 2. 2. Food -> INR 2,200

`POST /expenses/chat` · expected **200**, got **200** · 11.8s · **PASS** (status)

Request:
```json
{"prompt":"How much did I spend on food?"}
```

Response:
```json
{
  "response": "You spent INR 2,200 on food."
}
```

Server log:
```
[tool] get_category_expenses({"category":"food"}) -> {"found":true,"currency":"INR","category":"food","totalSpent":2200,"numberOfExpenses":3}
[agent] model requested get_category_expenses({"category":"food"})
[agent] tool get_category_expenses returned {"found":true,"currency":"INR","category":"food","totalSpent":2200,"numberOfExpenses":3}
```

### 3. 3. Highest category -> Shopping

`POST /expenses/chat` · expected **200**, got **200** · 16.8s · **PASS** (status)

Request:
```json
{"prompt":"Which category is highest?"}
```

Response:
```json
{
  "response": "The highest category is shopping with INR 5,500."
}
```

Server log:
```
[tool] get_expense_breakdown({}) -> {"currency":"INR","totalSpent":13500,"breakdown":[{"category":"shopping","amount":5500,"percentOfTotal":40.7},{"category":"entertainment","amount":2200,"percentOfTotal":16.3},{"category":"food","amount":2200,"percentOfTotal":16.3},{"category":"travel","amount":1800,"percentOfTotal":13.3},{"category":"utilities","amount":1800,"percentOfTotal":13.3}],"highestCategories":["shopping"]}
```

### 4. 4. Remaining budget -> INR 6,500

`POST /expenses/chat` · expected **200**, got **200** · 10.2s · **PASS** (status)

Request:
```json
{"prompt":"How much budget remains?"}
```

Response:
```json
{
  "response": "Your remaining budget is INR 6,500 (out of a monthly budget of INR 20,000, with INR 13,500 spent)."
}
```

Server log:
```
[tool] get_budget_status({}) -> {"currency":"INR","monthlyBudget":20000,"totalSpent":13500,"remainingBudget":6500,"percentUsed":67.5,"overBudget":false}
[agent] model requested get_budget_status({})
[agent] tool get_budget_status returned {"currency":"INR","monthlyBudget":20000,"totalSpent":13500,"remainingBudget":6500,"percentUsed":67.5,"overBudget":false}
```

### 5. 5. Another INR 8,000 -> exceeds by INR 1,500

`POST /expenses/chat` · expected **200**, got **200** · 5.4s · **PASS** (status)

Request:
```json
{"prompt":"Can I spend another INR 8,000?"}
```

Response:
```json
{
  "response": "No, you cannot. Spending INR 8,000 would exceed your remaining budget of INR 6,500, leaving you INR 1,500 over budget."
}
```

Server log:
```
[tool] get_budget_status({"proposedAmount":8000}) -> {"currency":"INR","monthlyBudget":20000,"totalSpent":13500,"remainingBudget":6500,"percentUsed":67.5,"overBudget":false,"proposedAmount":8000,"remainingAfterProposed":-1500,"proposedFitsBudget":false,"amountOverBudgetIfSpent":1500}
[agent] model requested get_budget_status({"proposedAmount":8000})
[agent] tool get_budget_status returned {"currency":"INR","monthlyBudget":20000,"totalSpent":13500,"remainingBudget":6500,"percentUsed":67.5,"overBudget":false,"proposedAmount":8000,"remainingAfterProposed":-1500,"proposedFitsBudget":false,
```

### 6. 6. Suggestions grounded in breakdown

`POST /expenses/chat` · expected **200**, got **200** · 12.1s · **PASS** (status)

Request:
```json
{"prompt":"How can I reduce expenses?"}
```

Response:
```json
{
  "response": "Your total spending this month is INR 13,500. Your highest spending category is shopping at INR 5,500 (40.7% of total), followed by entertainment at INR 2,200 (16.3%) and food at INR 2,200 (16.3%).\n\nSuggestion: To reduce expenses, you could start by reviewing your shopping purchases, as they make up the largest share of your budget. Setting a strict monthly limit on shopping and entertainment could help you save more."
}
```

Server log:
```
[tool] get_expense_breakdown({}) -> {"currency":"INR","totalSpent":13500,"breakdown":[{"category":"shopping","amount":5500,"percentOfTotal":40.7},{"category":"entertainment","amount":2200,"percentOfTotal":16.3},{"category":"food","amount":2200,"percentOfTotal":16.3},{"category":"travel","amount":1800,"percentOfTotal":13.3},{"category":"utilities","amount":1800,"percentOfTotal":13.3}],"highestCategories":["shopping"]}
[agent] model requested get_expense_breakdown({})
[agent] tool get_expense_breakdown returned {"currency":"INR","totalSpent":13500,"breakdown":[{"category":"shopping","amount":5500,"percentOfTotal":40.7},{"category":"entertainment","amount":2200,"percentOfTotal":16.3},{"category":"food","amoun
```

### 7. 7. Rent -> no recorded category

`POST /expenses/chat` · expected **200**, got **200** · 1.0s · **PASS** (status)

Request:
```json
{"prompt":"How much did I spend on rent?"}
```

Response:
```json
{
  "response": "There are no recorded expenses in that category."
}
```

Server log:
```
[tool] get_category_expenses({"category":"rent"}) -> {"found":false,"category":"rent","message":"No expenses are recorded under \"rent\".","knownCategories":["food","travel","shopping","entertainment","utilities"]}
[agent] model requested get_category_expenses({"category":"rent"})
[agent] tool get_category_expenses returned {"found":false,"category":"rent","message":"No expenses are recorded under \"rent\".","knownCategories":["food","travel","shopping","entertainment","utilities"]}
```

### 8. 8. Combined question -> multiple tool calls

`POST /expenses/chat` · expected **200**, got **200** · 21.1s · **PASS** (status)

Request:
```json
{"prompt":"Where am I spending the most money and how much budget is left?"}
```

Response:
```json
{
  "response": "You are spending the most money on shopping, with INR 5,500. The remaining budget is INR 6,500."
}
```

Server log:
```
[tool] get_expense_breakdown({}) -> {"currency":"INR","totalSpent":13500,"breakdown":[{"category":"shopping","amount":5500,"percentOfTotal":40.7},{"category":"entertainment","amount":2200,"percentOfTotal":16.3},{"category":"food","amount":2200,"percentOfTotal":16.3},{"category":"travel","amount":1800,"percentOfTotal":13.3},{"category":"utilities","amount":1800,"percentOfTotal":13.3}],"highestCategories":["shopping"]}
[tool] get_budget_status({}) -> {"currency":"INR","monthlyBudget":20000,"totalSpent":13500,"remainingBudget":6500,"percentUsed":67.5,"overBudget":false}
[agent] model requested get_expense_breakdown({})
[agent] model requested get_budget_status({})
[agent] tool get_expense_breakdown returned {"currency":"INR","totalSpent":13500,"breakdown":[{"category":"shopping","amount":5500,"percentOfTotal":40.7},{"category":"entertainment","amount":2200,"percentOfTotal":16.3},{"category":"food","amoun
[agent] tool get_budget_status returned {"currency":"INR","monthlyBudget":20000,"totalSpent":13500,"remainingBudget":6500,"percentUsed":67.5,"overBudget":false}
```

### 9. 9. Bonus: add_expense WITHOUT authorization -> not added

`POST /expenses/chat` · expected **200**, got **200** · 8.0s · **PASS** (status)

Request:
```json
{"prompt":"Add an expense of INR 500 for food"}
```

Response:
```json
{
  "response": "The expense was not added because it is not authorized. The client must confirm the addition. Please note that when added, the change is in memory only and resets on server restart."
}
```

Server log:
```
[tool] add_expense({"category":"food","amount":500}) -> {"added":false,"reason":"Not authorized. The client must send confirmAddExpense: true to allow adding an expense."}
[agent] model requested add_expense({"category":"food","amount":500})
[agent] tool add_expense returned {"added":false,"reason":"Not authorized. The client must send confirmAddExpense: true to allow adding an expense."}
```

### 10. 10. Bonus: add_expense WITH authorization -> added (in memory, resets on restart)

`POST /expenses/chat` · expected **200**, got **200** · 9.9s · **PASS** (status)

Request:
```json
{"prompt":"Add an expense of INR 500 for food","confirmAddExpense":true}
```

Response:
```json
{
  "response": "Expense of INR 500 for food added. Please note that this change is stored in memory only and resets on server restart."
}
```

Server log:
```
[tool] add_expense({"category":"food","amount":500}) -> {"added":true,"expense":{"id":11,"category":"food","amount":500},"note":"Stored in memory only. It resets when the server restarts."}
[agent] model requested add_expense({"category":"food","amount":500})
[agent] tool add_expense returned {"added":true,"expense":{"id":11,"category":"food","amount":500},"note":"Stored in memory only. It resets when the server restarts."}
```
