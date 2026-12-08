# 05 · AI Smart Expense Assistant

A multi-tool agent that answers spending questions. **All maths is done in JavaScript**, never by the model.

## Setup and run

```bash
cd 05-expense-assistant
npm install
cp .env.example .env   # add your GEMINI_API_KEY
npm start              # http://localhost:3005
npm test
```

## Endpoint

`POST /expenses/chat`

| Field | Type | Rules |
| --- | --- | --- |
| prompt | string | required, non-blank, max 1000 chars |
| confirmAddExpense | boolean | optional (bonus). Must be `true` for `add_expense` to write |

`200 {"response": "..."}` · `400` invalid input · `502` model failure or empty answer.

## Tools

| Tool | Input | Output |
| --- | --- | --- |
| get_total_expenses | `{}` | total spent, count |
| get_category_expenses | `{ category }` | category total, or `found: false` with known categories |
| get_expense_breakdown | `{}` | per-category totals sorted high to low, % share, highest category |
| get_budget_status | `{ proposedAmount? }` | budget, spent, remaining; with `proposedAmount` also the balance after it and the amount over budget |
| add_expense (bonus) | `{ category, amount > 0 }` | adds to the in-memory store only when authorized |

Reference values verified by tests: total INR 13,500 · food 2,200 · travel 1,800 · shopping 5,500 (highest) · entertainment 2,200 · utilities 1,800 · remaining 6,500 · an extra INR 8,000 exceeds the budget by INR 1,500.

## Design choices

- `src/expenseService.js` uses `filter`/`reduce` on a **copy** of the starter data, so read-only tools never mutate it.
- `get_budget_status` takes an optional `proposedAmount` (the extension the brief allows), so "can I spend 8,000 more?" is answered by code.
- **Bonus authorization is enforced in code**: the HTTP flag `confirmAddExpense` is passed to the tool through LangChain's run config (`configurable.allowExpenseWrites`). Without it the tool refuses, whatever the model asks for. Added expenses live in memory and reset on restart.
- Every tool logs its input and output (`[tool] ...`).

## Testing

`requests.http` covers all seven acceptance prompts, a combined question, and add_expense with and without authorization.
