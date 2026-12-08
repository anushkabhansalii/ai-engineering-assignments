import { starterExpenses, monthlyBudget, CURRENCY } from "./expenseData.js";

// All maths happens here in plain JavaScript. The model never does arithmetic.
// The store is a copy so the starter array is never mutated. It is in memory
// only, so anything added through add_expense resets on server restart.
export function createExpenseStore(initial = starterExpenses, budget = monthlyBudget) {
  const expenses = initial.map((e) => ({ ...e }));

  const normalize = (c) => String(c ?? "").trim().toLowerCase();
  const sum = (list) => list.reduce((total, e) => total + e.amount, 0);

  function getTotalExpenses() {
    return { currency: CURRENCY, totalSpent: sum(expenses), numberOfExpenses: expenses.length };
  }

  function getCategoryExpenses(category) {
    const name = normalize(category);
    const items = expenses.filter((e) => e.category === name);
    if (!items.length) {
      return {
        found: false,
        category: name,
        message: `No expenses are recorded under "${name}".`,
        knownCategories: [...new Set(expenses.map((e) => e.category))],
      };
    }
    return { found: true, currency: CURRENCY, category: name, totalSpent: sum(items), numberOfExpenses: items.length };
  }

  function getExpenseBreakdown() {
    const totals = {};
    for (const e of expenses) totals[e.category] = (totals[e.category] ?? 0) + e.amount;
    const total = sum(expenses);
    const breakdown = Object.entries(totals)
      .map(([category, amount]) => ({ category, amount, percentOfTotal: total ? Math.round((amount / total) * 1000) / 10 : 0 }))
      .sort((a, b) => b.amount - a.amount || a.category.localeCompare(b.category));
    const top = breakdown[0]?.amount;
    return {
      currency: CURRENCY,
      totalSpent: total,
      breakdown,
      highestCategories: breakdown.filter((b) => b.amount === top).map((b) => b.category),
    };
  }

  // Optional proposedAmount lets the tool answer "can I spend X more?" exactly.
  function getBudgetStatus(proposedAmount) {
    const totalSpent = sum(expenses);
    const remaining = budget - totalSpent;
    const status = {
      currency: CURRENCY,
      monthlyBudget: budget,
      totalSpent,
      remainingBudget: remaining,
      percentUsed: Math.round((totalSpent / budget) * 1000) / 10,
      overBudget: remaining < 0,
    };
    if (proposedAmount !== undefined) {
      const after = remaining - proposedAmount;
      status.proposedAmount = proposedAmount;
      status.remainingAfterProposed = after;
      status.proposedFitsBudget = after >= 0;
      status.amountOverBudgetIfSpent = after < 0 ? -after : 0;
    }
    return status;
  }

  function addExpense(category, amount) {
    const name = normalize(category);
    if (!name) throw new Error("category is required");
    if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
      throw new Error("amount must be a positive finite number");
    }
    const id = expenses.reduce((max, e) => Math.max(max, e.id), 0) + 1;
    const record = { id, category: name, amount };
    expenses.push(record);
    return record;
  }

  return { getTotalExpenses, getCategoryExpenses, getExpenseBreakdown, getBudgetStatus, addExpense, _expenses: expenses };
}
