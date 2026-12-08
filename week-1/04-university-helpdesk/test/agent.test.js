import { test } from "node:test";
import assert from "node:assert/strict";
import { buildAgent, SYSTEM_PROMPT } from "../src/agent.js";
import { createApp } from "../src/app.js";
import { runAgent } from "../src/runAgent.js";
import { FakeToolModel, toolResults } from "./fakeToolModel.js";

async function withServer(app, fn) {
  const server = app.listen(0);
  await new Promise((r) => server.once("listening", r));
  try { return await fn(`http://127.0.0.1:${server.address().port}`); } finally { server.close(); }
}
const ask = (base, body) =>
  fetch(`${base}/helpdesk/chat`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

test("system prompt names topics but never contains policy text", () => {
  assert.match(SYSTEM_PROMPT, /attendance, examination, fees/);
  assert.doesNotMatch(SYSTEM_PROMPT, /December 5|75%|8 AM/);
});

test("agent executes the real tool and the final text uses its result", async () => {
  const model = new FakeToolModel([
    { toolCalls: [{ name: "get_university_information", args: { topic: "fees" } }] },
    (msgs) => ({ text: `Fees are due: ${toolResults(msgs)[0].information}` }),
  ]);
  const { text, toolsUsed } = await runAgent(buildAgent(model), "When must I pay fees?");
  assert.deepEqual(model.boundTools, ["get_university_information"]);
  assert.deepEqual(toolsUsed, ["get_university_information"]);
  assert.equal(text, "Fees are due: The semester fee payment deadline is December 5.");
});

test("multi-topic question runs the tool twice in one turn", async () => {
  const model = new FakeToolModel([
    { toolCalls: [
      { name: "get_university_information", args: { topic: "examination" } },
      { name: "get_university_information", args: { topic: "fees" } },
    ] },
    (msgs) => ({ text: toolResults(msgs).map((r) => r.information).join(" ") }),
  ]);
  const { text, toolsUsed } = await runAgent(buildAgent(model), "When are exams and fees due?");
  assert.equal(toolsUsed.length, 2);
  assert.match(text, /December 15/);
  assert.match(text, /December 5/);
});

test("missing info: tool returns not found and agent passes that through", async () => {
  const model = new FakeToolModel([
    { toolCalls: [{ name: "get_university_information", args: { topic: "hostel wifi" } }] },
    (msgs) => ({ text: toolResults(msgs)[0].found ? "?" : "That information is not available." }),
  ]);
  const { text } = await runAgent(buildAgent(model), "What is the hostel Wi-Fi password?");
  assert.equal(text, "That information is not available.");
});

test("HTTP: 200 with only a response field, raw messages never leak", async () => {
  const model = new FakeToolModel([
    { toolCalls: [{ name: "get_university_information", args: { topic: "library" } }] },
    { text: "Yes, the library is open until 10 PM." },
  ]);
  await withServer(createApp({ agent: buildAgent(model) }), async (base) => {
    const res = await ask(base, { prompt: "Can I enter the library at 9 PM?" });
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { response: "Yes, the library is open until 10 PM." });
  });
});

test("HTTP: invalid prompt 400, agent failure 502, empty answer 502", async () => {
  const neverCalled = new FakeToolModel([{ throw: "should not be called" }]);
  await withServer(createApp({ agent: buildAgent(neverCalled) }), async (base) => {
    for (const body of [{}, { prompt: "" }, { prompt: "   " }, { prompt: 5 }, { prompt: "x".repeat(1001) }]) {
      assert.equal((await ask(base, body)).status, 400);
    }
  });
  assert.equal(neverCalled.turn, 0);
  await withServer(createApp({ agent: buildAgent(new FakeToolModel([{ throw: "quota" }])) }), async (base) => {
    assert.equal((await ask(base, { prompt: "fees?" })).status, 502);
  });
  await withServer(createApp({ agent: buildAgent(new FakeToolModel([{ text: "" }])) }), async (base) => {
    assert.equal((await ask(base, { prompt: "fees?" })).status, 502);
  });
});
