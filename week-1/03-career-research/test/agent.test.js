import { test } from "node:test";
import assert from "node:assert/strict";
import { TavilySearch } from "@langchain/tavily";
import { buildAgent, buildUserMessage } from "../src/agent.js";
import { createApp } from "../src/app.js";
import { FakeToolModel } from "./fakeToolModel.js";

// Real TavilySearch tool, only the network wrapper is stubbed.
function tavilyWith(rawResults) {
  const queries = [];
  const tool = new TavilySearch({
    maxResults: 5,
    apiWrapper: { rawResults: async (p) => { queries.push(p.query); return typeof rawResults === "function" ? rawResults() : rawResults; } },
  });
  return { tool, queries };
}

const goodResults = {
  query: "backend developer fresher india",
  results: [
    { title: "Backend Developer - Acme", url: "https://jobs.example.com/acme-backend", content: "Node.js, SQL, REST APIs, Docker", score: 0.9 },
    { title: "SDE 1 Backend", url: "https://careers.example.org/sde1", content: "Java or Node, system design basics", score: 0.8 },
  ],
};

async function withServer(app, fn) {
  const server = app.listen(0);
  await new Promise((r) => server.once("listening", r));
  try { return await fn(`http://127.0.0.1:${server.address().port}`); } finally { server.close(); }
}
const post = (base, body) =>
  fetch(`${base}/career/analyze`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

const valid = { targetRole: "Backend Developer", currentSkills: ["JavaScript", "Node.js", "Express", "MongoDB"], experienceLevel: "Fresher", location: "India" };

test("agent really runs Tavily, keeps real URLs and strips invented ones", async () => {
  const { tool, queries } = tavilyWith(goodResults);
  const model = new FakeToolModel([
    { toolCalls: [{ name: "tavily_search", args: { query: "backend developer fresher requirements India" } }] },
    { text: "1. Current market requirements (from search)\n- Node.js, SQL\n6. Sources\n- https://jobs.example.com/acme-backend\n- https://made-up.example.net/fake." },
  ]);
  await withServer(createApp({ agent: buildAgent(model, tool) }), async (base) => {
    const res = await post(base, valid);
    assert.equal(res.status, 200);
    const { response, ...rest } = await res.json();
    assert.deepEqual(rest, {});
    assert.match(response, /https:\/\/jobs\.example\.com\/acme-backend/);
    assert.doesNotMatch(response, /made-up\.example\.net/);
    assert.match(response, /\[link removed: not returned by search\]\./);
    assert.match(response, /1 link\(s\) were removed/);
  });
  assert.deepEqual(queries, ["backend developer fresher requirements India"]);
  assert.deepEqual(model.boundTools, ["tavily_search"]);
});

test("search failure is passed to the model and always disclosed", async () => {
  const { tool } = tavilyWith(() => { throw new Error("Tavily 500"); });
  let sawError = false;
  const model = new FakeToolModel([
    { toolCalls: [{ name: "tavily_search", args: { query: "ai engineer india" } }] },
    (msgs) => {
      const toolMsg = msgs.find((m) => m._getType() === "tool");
      sawError = /Tavily 500/.test(toolMsg.content);
      return { text: "1. Current market requirements (from search)\n- General guidance only." };
    },
  ]);
  await withServer(createApp({ agent: buildAgent(model, tool) }), async (base) => {
    const { response } = await (await post(base, { ...valid, targetRole: "AI Engineer", currentSkills: [] })).json();
    assert.match(response, /web search failed or returned no results/);
  });
  assert.ok(sawError, "model should receive the search error");
});

test("answer with no search at all gets a disclosure", async () => {
  const { tool } = tavilyWith(goodResults);
  const model = new FakeToolModel([{ text: "Learn Docker." }]);
  await withServer(createApp({ agent: buildAgent(model, tool) }), async (base) => {
    const { response } = await (await post(base, valid)).json();
    assert.match(response, /no live search was run/);
  });
});

test("validation: 400 for bad input and the agent is never called", async () => {
  const model = new FakeToolModel([{ throw: "never" }]);
  const { tool } = tavilyWith(goodResults);
  const bad = [
    { ...valid, targetRole: undefined },
    { ...valid, targetRole: "  " },
    { ...valid, location: 5 },
    { ...valid, experienceLevel: "" },
    { ...valid, currentSkills: "JavaScript" },
    { ...valid, currentSkills: ["JS", 3] },
    { ...valid, currentSkills: ["JS", " "] },
    { ...valid, currentSkills: undefined },
    { ...valid, weeksAvailable: 0 },
    { ...valid, weeksAvailable: 2.5 },
    { ...valid, weeksAvailable: "6" },
  ];
  await withServer(createApp({ agent: buildAgent(model, tool) }), async (base) => {
    for (const body of bad) assert.equal((await post(base, body)).status, 400, JSON.stringify(body));
  });
  assert.equal(model.turn, 0);
});

test("empty skills array is allowed and described as beginner; weeksAvailable adapts the plan", () => {
  const msg = buildUserMessage({ ...valid, currentSkills: [], weeksAvailable: 6 });
  assert.match(msg, /none listed \(treat as a beginner\)/);
  assert.match(msg, /6-week plan/);
  assert.match(buildUserMessage(valid), /4-week plan/);
});

test("upstream model failure gives 502", async () => {
  const { tool } = tavilyWith(goodResults);
  await withServer(createApp({ agent: buildAgent(new FakeToolModel([{ throw: "gemini down" }]), tool) }), async (base) => {
    assert.equal((await post(base, valid)).status, 502);
  });
});
