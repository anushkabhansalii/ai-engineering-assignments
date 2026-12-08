import { test } from "node:test";
import assert from "node:assert/strict";
import { buildAgent } from "../src/agent.js";
import { createApp } from "../src/app.js";
import { runAgent } from "../src/runAgent.js";
import { createExpenseStore } from "../src/expenseService.js";
import { FakeToolModel, toolResults } from "./fakeToolModel.js";

async function withServer(app, fn) {
  const server = app.listen(0);
  await new Promise((r) => server.once("listening", r));
  try { return await fn(`http://127.0.0.1:${server.address().port}`); } finally { server.close(); }
}
const ask = (base, body) =>
  fetch(`${base}/expenses/chat`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

test("all five tools are registered with one agent", async () => {
  const model = new FakeToolModel([{ text: "hi" }]);
  await runAgent(buildAgent(model, createExpenseStore()), "hi");
  assert.deepEqual(model.boundTools.sort(), ["add_expense", "get_budget_status", "get_category_expenses", "get_expense_breakdown", "get_total_expenses"]);
});

test("combined question: breakdown + budget tools both run, numbers come from tools", async () => {
  const model = new FakeToolModel([
    { toolCalls: [{ name: "get_expense_breakdown", args: {} }, { name: "get_budget_status", args: {} }] },
    (msgs) => {
      const [b, s] = toolResults(msgs);
      return { text: `${b.highestCategories[0]} INR ${b.breakdown[0].amount}; remaining INR ${s.remainingBudget}` };
    },
  ]);
  const { text, toolsUsed } = await runAgent(buildAgent(model, createExpenseStore()), "Where am I spending most and how much is left?");
  assert.deepEqual(toolsUsed, ["get_expense_breakdown", "get_budget_status"]);
  assert.equal(text, "shopping INR 5500; remaining INR 6500");
});

test("HTTP: add_expense through the agent is blocked unless confirmAddExpense is true", async () => {
  const script = () => [
    { toolCalls: [{ name: "add_expense", args: { category: "food", amount: 300 } }] },
    (msgs) => ({ text: toolResults(msgs)[0].added ? "added" : "not added" }),
  ];
  const store = createExpenseStore();
  await withServer(createApp({ agent: buildAgent(new FakeToolModel(script()), store) }), async (base) => {
    const res = await ask(base, { prompt: "Add 300 for food" });
    assert.deepEqual(await res.json(), { response: "not added" });
  });
  assert.equal(store.getTotalExpenses().totalSpent, 13500);
  await withServer(createApp({ agent: buildAgent(new FakeToolModel(script()), store) }), async (base) => {
    const res = await ask(base, { prompt: "Add 300 for food", confirmAddExpense: true });
    assert.deepEqual(await res.json(), { response: "added" });
  });
  assert.equal(store.getTotalExpenses().totalSpent, 13800);
});

test("HTTP: validation 400s and upstream 502s", async () => {
  const neverCalled = new FakeToolModel([{ throw: "nope" }]);
  await withServer(createApp({ agent: buildAgent(neverCalled, createExpenseStore()) }), async (base) => {
    for (const body of [{}, { prompt: "" }, { prompt: " " }, { prompt: [] }, { prompt: "ok", confirmAddExpense: "yes" }]) {
      assert.equal((await ask(base, body)).status, 400, JSON.stringify(body));
    }
  });
  assert.equal(neverCalled.turn, 0);
  await withServer(createApp({ agent: buildAgent(new FakeToolModel([{ throw: "down" }]), createExpenseStore()) }), async (base) => {
    assert.equal((await ask(base, { prompt: "total?" })).status, 502);
  });
});
