import { test } from "node:test";
import assert from "node:assert/strict";
import { createExpenseStore } from "../src/expenseService.js";
import { starterExpenses } from "../src/expenseData.js";
import { buildExpenseTools } from "../src/tools.js";

test("matches the reference table exactly", () => {
  const s = createExpenseStore();
  assert.equal(s.getTotalExpenses().totalSpent, 13500);
  const expected = { food: 2200, travel: 1800, shopping: 5500, entertainment: 2200, utilities: 1800 };
  for (const [cat, amt] of Object.entries(expected)) assert.equal(s.getCategoryExpenses(cat).totalSpent, amt);
  const b = s.getExpenseBreakdown();
  assert.deepEqual(b.highestCategories, ["shopping"]);
  assert.equal(b.breakdown.reduce((t, x) => t + x.amount, 0), 13500);
  assert.equal(s.getBudgetStatus().remainingBudget, 6500);
});

test("category lookup is case-insensitive and unknown categories are not found", () => {
  const s = createExpenseStore();
  assert.equal(s.getCategoryExpenses("  FOOD ").totalSpent, 2200);
  const rent = s.getCategoryExpenses("rent");
  assert.equal(rent.found, false);
  assert.ok(rent.knownCategories.includes("food"));
});

test("proposed 8000 exceeds budget by exactly 1500", () => {
  const st = createExpenseStore().getBudgetStatus(8000);
  assert.equal(st.proposedFitsBudget, false);
  assert.equal(st.amountOverBudgetIfSpent, 1500);
  assert.equal(st.remainingAfterProposed, -1500);
  assert.equal(createExpenseStore().getBudgetStatus(6500).proposedFitsBudget, true);
});

test("edge cases: empty data and an over-budget month", () => {
  const empty = createExpenseStore([], 1000);
  assert.equal(empty.getTotalExpenses().totalSpent, 0);
  assert.deepEqual(empty.getExpenseBreakdown().breakdown, []);
  const over = createExpenseStore([{ id: 1, category: "food", amount: 1200 }], 1000);
  assert.equal(over.getBudgetStatus().overBudget, true);
  assert.equal(over.getBudgetStatus().remainingBudget, -200);
});

test("read-only tools never mutate the starter array", async () => {
  const snapshot = JSON.stringify(starterExpenses);
  const s = createExpenseStore();
  s.addExpense("food", 100);
  assert.equal(JSON.stringify(starterExpenses), snapshot);
});

test("addExpense validates positive finite amounts", () => {
  const s = createExpenseStore();
  for (const bad of [0, -5, NaN, Infinity, "100"]) assert.throws(() => s.addExpense("food", bad));
  assert.deepEqual(s.addExpense("Rent", 5000), { id: 11, category: "rent", amount: 5000 });
  assert.equal(s.getTotalExpenses().totalSpent, 18500);
});

test("tool.invoke: schemas validate input", async () => {
  const [total, category, breakdown, budget, add] = buildExpenseTools(createExpenseStore());
  assert.equal(JSON.parse(await total.invoke({})).totalSpent, 13500);
  assert.equal(JSON.parse(await category.invoke({ category: "travel" })).totalSpent, 1800);
  assert.equal(JSON.parse(await breakdown.invoke({})).breakdown[0].category, "shopping");
  assert.equal(JSON.parse(await budget.invoke({ proposedAmount: 8000 })).amountOverBudgetIfSpent, 1500);
  await assert.rejects(() => category.invoke({ category: 5 }));
  await assert.rejects(() => budget.invoke({ proposedAmount: -1 }));
  await assert.rejects(() => add.invoke({ category: "food", amount: 0 }));
});

test("add_expense refuses without authorization and writes with it", async () => {
  const store = createExpenseStore();
  const add = buildExpenseTools(store)[4];
  const denied = JSON.parse(await add.invoke({ category: "food", amount: 100 }));
  assert.equal(denied.added, false);
  assert.equal(store.getTotalExpenses().totalSpent, 13500);
  const ok = JSON.parse(await add.invoke({ category: "food", amount: 100 }, { configurable: { allowExpenseWrites: true } }));
  assert.equal(ok.added, true);
  assert.equal(store.getTotalExpenses().totalSpent, 13600);
});
