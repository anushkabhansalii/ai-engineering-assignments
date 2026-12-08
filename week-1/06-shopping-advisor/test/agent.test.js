import { test } from "node:test";
import assert from "node:assert/strict";
import { TavilySearch } from "@langchain/tavily";
import { buildAgent } from "../src/agent.js";
import { createApp } from "../src/app.js";
import { runAgent } from "../src/runAgent.js";
import { FakeToolModel } from "./fakeToolModel.js";

function tavily(results = { results: [{ title: "ASUS Vivobook 16 on Amazon", url: "https://shop.example.com/asus-vivobook-16", content: "Rs 52,990", score: 0.9 }] }) {
  const queries = [];
  const tool = new TavilySearch({ maxResults: 5, apiWrapper: { rawResults: async (p) => { queries.push(p.query); return results; } } });
  return { tool, queries };
}
const parse = (m) => JSON.parse(m.content);
const tools = (msgs) => msgs.filter((m) => m._getType() === "tool");

async function withServer(app, fn) {
  const server = app.listen(0);
  await new Promise((r) => server.once("listening", r));
  try { return await fn(`http://127.0.0.1:${server.address().port}`); } finally { server.close(); }
}
const ask = (base, body) =>
  fetch(`${base}/shopping/chat`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

test("all custom tools plus Tavily are registered with one agent", async () => {
  const model = new FakeToolModel([{ text: "An operating system manages hardware and runs programs." }]);
  const { text, toolsUsed } = await runAgent(buildAgent(model, tavily().tool), "What is an operating system?");
  assert.deepEqual(model.boundTools.sort(), ["calculate_bundle_price", "check_stock", "filter_products", "search_product", "tavily_search"]);
  assert.deepEqual(toolsUsed, []);
  assert.match(text, /operating system/);
});

test("internal recommendation: filter runs in JS, no web search, ASUS is the purchasable pick", async () => {
  const { tool, queries } = tavily();
  const model = new FakeToolModel([
    { toolCalls: [{ name: "filter_products", args: { category: "laptop", maxPrice: 60000, minRamGB: 16 } }] },
    (msgs) => {
      const r = parse(tools(msgs)[0]);
      const buy = r.products.filter((p) => p.inStock).map((p) => p.name);
      const out = r.products.filter((p) => !p.inStock).map((p) => p.name);
      return { text: `Buy: ${buy.join(", ")}. Out of stock: ${out.join(", ")}.` };
    },
  ]);
  const { text, toolsUsed } = await runAgent(buildAgent(model, tool), "Recommend an available 16GB laptop within INR 60,000");
  assert.equal(text, "Buy: ASUS Vivobook. Out of stock: Dell Inspiron.");
  assert.deepEqual(toolsUsed, ["filter_products"]);
  assert.equal(queries.length, 0);
});

test("comparison: internal lookup and Tavily both run, real link kept, invented link removed", async () => {
  const { tool, queries } = tavily();
  const model = new FakeToolModel([
    { toolCalls: [{ name: "search_product", args: { productName: "ASUS Vivobook" } }, { name: "tavily_search", args: { query: "ASUS Vivobook 16GB price India" } }] },
    (msgs) => {
      const store = parse(tools(msgs)[0]).matches[0].priceINR;
      return { text: `Our store: INR ${store}. Online: INR 52,990 (https://shop.example.com/asus-vivobook-16) and INR 50,000 (https://invented.example.net/x). Configurations may differ.` };
    },
  ]);
  await withServer(createApp({ agent: buildAgent(model, tool) }), async (base) => {
    const res = await ask(base, { prompt: "Compare ASUS Vivobook with online prices" });
    assert.equal(res.status, 200);
    const { response } = await res.json();
    assert.match(response, /Our store: INR 55000/);
    assert.match(response, /https:\/\/shop\.example\.com\/asus-vivobook-16/);
    assert.doesNotMatch(response, /invented\.example\.net/);
  });
  assert.deepEqual(queries, ["ASUS Vivobook 16GB price India"]);
});

test("bundle: multiple lookups then exact JS total", async () => {
  const model = new FakeToolModel([
    { toolCalls: [{ name: "filter_products", args: { category: "laptop", maxPrice: 60000 } }, { name: "filter_products", args: { category: "accessories" } }] },
    { toolCalls: [{ name: "calculate_bundle_price", args: { items: [{ productName: "Lenovo IdeaPad", quantity: 1 }, { productName: "Mechanical Keyboard", quantity: 1 }, { productName: "Logitech Mouse", quantity: 1 }], budget: 60000 } }] },
    (msgs) => {
      const b = parse(tools(msgs).at(-1));
      return { text: `Total INR ${b.totalINR}, within budget: ${b.withinBudget}, left INR ${b.remainingINR}` };
    },
  ]);
  const { text, toolsUsed } = await runAgent(buildAgent(model, tavily().tool), "Laptop and accessories within INR 60,000");
  assert.equal(text, "Total INR 50000, within budget: true, left INR 10000");
  assert.deepEqual(toolsUsed, ["filter_products", "filter_products", "calculate_bundle_price"]);
});

test("HTTP validation and upstream errors", async () => {
  const never = new FakeToolModel([{ throw: "never" }]);
  await withServer(createApp({ agent: buildAgent(never, tavily().tool) }), async (base) => {
    for (const body of [{}, { prompt: "" }, { prompt: "  " }, { prompt: 1 }, { prompt: "x".repeat(1501) }]) {
      assert.equal((await ask(base, body)).status, 400);
    }
    const malformed = await fetch(`${base}/shopping/chat`, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{oops" });
    assert.equal(malformed.status, 400);
  });
  assert.equal(never.turn, 0);
  await withServer(createApp({ agent: buildAgent(new FakeToolModel([{ throw: "down" }]), tavily().tool) }), async (base) => {
    assert.equal((await ask(base, { prompt: "price of macbook air?" })).status, 502);
  });
  await withServer(createApp({ agent: buildAgent(new FakeToolModel([{ text: "" }]), tavily().tool) }), async (base) => {
    assert.equal((await ask(base, { prompt: "price of macbook air?" })).status, 502);
  });
});
