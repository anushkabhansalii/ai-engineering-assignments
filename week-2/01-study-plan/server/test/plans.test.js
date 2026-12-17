import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { inclusiveDays, planWindow } from "../services/planWindow.service.js";
import { buildStudyPlannerPrompt } from "../prompts/GoalPrompt.js";

const DAY = 86400000;
const midnight = (offsetDays) => {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  return new Date(d.getTime() + offsetDays * DAY);
};

test("inclusive UTC calendar days ignore the time of day", () => {
  const now = new Date("2026-12-17T23:59:00Z");
  assert.equal(inclusiveDays("2026-12-21T00:00:00Z", now), 5);
  assert.equal(inclusiveDays("2026-12-17T00:00:00Z", now), 1);
  assert.equal(inclusiveDays("2026-12-16T23:59:59Z", now), 0);
  // Month and year boundaries
  assert.equal(inclusiveDays("2027-01-02T00:00:00Z", new Date("2026-12-31T05:00:00Z")), 3);
});

test("plan window: 4 days ahead at 1.5 h is 5 days and 7.5 hours; past and >30 days are rejected", () => {
  const now = new Date("2026-12-17T10:00:00Z");
  assert.deepEqual(planWindow({ deadline: "2026-12-21", hoursPerDay: 1.5 }, now), { days: 5, availableHours: 7.5 });
  assert.deepEqual(planWindow({ deadline: "2026-12-17", hoursPerDay: 2 }, now), { days: 1, availableHours: 2 });
  assert.deepEqual(planWindow({ deadline: "2027-01-15", hoursPerDay: 1 }, now), { days: 30, availableHours: 30 });
  assert.match(planWindow({ deadline: "2027-01-16", hoursPerDay: 1 }, now).error, /at most 30/);
  assert.match(planWindow({ deadline: "2026-12-16", hoursPerDay: 1 }, now).error, /passed/);
  assert.equal(planWindow({ deadline: "2026-12-19", hoursPerDay: 1.1 }, now).availableHours, 3.3);
});

test("planner prompt carries topics, proficiency, deadline and the app-calculated time budget", () => {
  const prompt = buildStudyPlannerPrompt(
    { subject: "React", topics: ["Hooks", "Routing", "Redux"], proficiency: "Beginner", deadline: new Date("2026-12-21"), hoursPerDay: 1.5 },
    5,
    7.5,
  );
  for (const part of ["Hooks, Routing, Redux", "Beginner", "2026-12-21", "Number of days: 5", "Hours per day: 1.5", "Total available hours: 7.5"]) {
    assert.ok(prompt.includes(part), part);
  }
  assert.match(prompt, /<goal_data>[\s\S]*<\/goal_data>/);
});

test("HTTP preview and confirm against a real MongoDB", async (t) => {
  process.env.JWT_SECRET ||= randomUUID() + randomUUID();
  process.env.GEMINI_API_KEY ||= "test";
  const { connectTestDb } = await import("./helpers/mongo.js");
  await connectTestDb(t);
  const { createApp } = await import("../app.js");
  const { llm } = await import("../services/llm.service.js");
  const { default: StudyPlan } = await import("../models/StudyPlan.js");
  const { default: StudyGoal } = await import("../models/StudyGoal.js");
  const { User, Session } = await import("../models/User.js");
  await Promise.all([User.init(), Session.init(), StudyPlan.init()]);

  const server = createApp().listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => server.close());

  // Stub only the network call to Gemini. Everything else is real.
  let calls = 0;
  let lastMessages;
  let nextAnswer = () => "Day 1: Hooks (1.5 h)\nDay 5: Revision (1.5 h)";
  t.mock.method(llm, "invoke", async (messages) => {
    calls++;
    lastMessages = messages;
    const answer = nextAnswer();
    if (answer instanceof Error) throw answer;
    return { text: answer };
  });

  let cookie = "";
  async function request(path, body, status, method = body === undefined ? "GET" : "POST", raw) {
    const res = await fetch(`http://127.0.0.1:${server.address().port}/api${path}`, {
      method,
      headers: { "Content-Type": "application/json", "X-StudyPilot": "1", Cookie: cookie },
      body: raw ?? (body === undefined ? undefined : JSON.stringify(body)),
    });
    const text = await res.text();
    assert.equal(res.status, status, `${method} ${path} -> ${res.status} ${text}`);
    if (res.headers.has("set-cookie")) cookie = res.headers.get("set-cookie").split(";")[0];
    return text ? JSON.parse(text) : null;
  }
  const countPlans = () => StudyPlan.countDocuments();

  await request("/plans/preview", { goalId: "a".repeat(24) }, 401);
  await request("/auth/signup", { email: "student@example.com", password: "classroom-demo" }, 201);
  const goal = await request("/goals", {
    subject: "React", topics: ["Hooks", "Routing", "Redux"], proficiency: "Beginner",
    deadline: midnight(4).toISOString(), hoursPerDay: 1.5,
  }, 201);

  await t.test("preview returns 5 days / 7.5 h and writes nothing", async () => {
    const preview = await request("/plans/preview", { goalId: goal._id }, 200);
    assert.equal(preview.goalId, goal._id);
    assert.equal(preview.days, 5);
    assert.equal(preview.availableHours, 7.5);
    assert.equal(preview.goalVersion, goal.updatedAt);
    assert.match(preview.generatedPlan, /Day 1/);
    assert.equal(await countPlans(), 0);
    assert.deepEqual(lastMessages.map((m) => m.role), ["system", "user"]);
    assert.match(lastMessages[1].content, /Total available hours: 7.5/);
  });

  await t.test("regenerate twice: still no StudyPlan documents", async () => {
    await request("/plans/preview", { goalId: goal._id }, 200);
    await request("/plans/preview", { goalId: goal._id }, 200);
    assert.equal(await countPlans(), 0);
  });

  await t.test("confirm saves exactly one AI plan with the approved text, without calling Gemini", async () => {
    const preview = await request("/plans/preview", { goalId: goal._id }, 200);
    const before = calls;
    const edited = preview.generatedPlan + "\nStudent note: start with useState.";
    const saved = await request("/plans/confirm", { goalId: goal._id, goalVersion: preview.goalVersion, generatedPlan: edited, previewId: preview.previewId }, 201);
    assert.equal(calls, before);
    assert.equal(saved.source, "ai");
    assert.equal(saved.goalId, goal._id);
    assert.equal(saved.generatedPlan, edited);
    assert.equal(await countPlans(), 1);

    // Bonus: confirming the same preview again does not duplicate it.
    const again = await request("/plans/confirm", { goalId: goal._id, goalVersion: preview.goalVersion, generatedPlan: edited, previewId: preview.previewId }, 200);
    assert.equal(again._id, saved._id);
    assert.equal(await countPlans(), 1);
  });

  await t.test("goal edited after preview: confirm returns 409 and saves nothing", async () => {
    const preview = await request("/plans/preview", { goalId: goal._id }, 200);
    await new Promise((r) => setTimeout(r, 5));
    await request(`/goals/${goal._id}`, { hoursPerDay: 2 }, 200, "PATCH");
    const before = await countPlans();
    await request("/plans/confirm", { goalId: goal._id, goalVersion: preview.goalVersion, generatedPlan: preview.generatedPlan }, 409);
    assert.equal(await countPlans(), before);
    // A fresh preview uses the new hours from the database.
    const fresh = await request("/plans/preview", { goalId: goal._id }, 200);
    assert.equal(fresh.availableHours, 10);
    await request("/plans/confirm", { goalId: goal._id, goalVersion: fresh.goalVersion, generatedPlan: fresh.generatedPlan }, 201);
  });

  await t.test("client-supplied hours and deadline are ignored", async () => {
    const preview = await request("/plans/preview", { goalId: goal._id, hoursPerDay: 24, deadline: midnight(29).toISOString() }, 200);
    assert.equal(preview.days, 5);
    assert.equal(preview.availableHours, 10);
  });

  await t.test("deadline today gives a one-day plan", async () => {
    const today = await request("/goals", { subject: "CSS", topics: ["Flexbox"], deadline: midnight(0).toISOString(), hoursPerDay: 2 }, 201);
    const preview = await request("/plans/preview", { goalId: today._id }, 200);
    assert.equal(preview.days, 1);
    assert.equal(preview.availableHours, 2);
  });

  await t.test("past deadline and over 30 days give 400 with no model call", async () => {
    const past = await StudyGoal.create({ owner: (await User.findOne())._id, subject: "Old", topics: ["x"], deadline: midnight(-1), hoursPerDay: 1 });
    const far = await request("/goals", { subject: "Far", topics: ["x"], deadline: midnight(30).toISOString(), hoursPerDay: 1 }, 201);
    const edge = await request("/goals", { subject: "Edge", topics: ["x"], deadline: midnight(29).toISOString(), hoursPerDay: 1 }, 201);
    const before = calls;
    assert.match((await request("/plans/preview", { goalId: past.id }, 400)).error, /passed/);
    assert.match((await request("/plans/preview", { goalId: far._id }, 400)).error, /30/);
    assert.equal(calls, before);
    assert.equal((await request("/plans/preview", { goalId: edge._id }, 200)).days, 30);
    // Confirm revalidates the date too.
    await request("/plans/confirm", { goalId: past.id, goalVersion: past.updatedAt.toISOString(), generatedPlan: "Day 1" }, 400);
  });

  await t.test("invalid and unknown IDs: 400 / 404 with no model call", async () => {
    const before = calls;
    for (const goalId of [undefined, "", "abc", 42, "z".repeat(24)]) {
      await request("/plans/preview", { goalId }, 400);
    }
    await request("/plans/preview", { goalId: "0".repeat(24) }, 404);
    await request("/plans/preview", undefined, 400, "POST", "{not json");
    assert.equal(calls, before);
  });

  await t.test("confirm validation: blank, too long, missing version, bad previewId", async () => {
    const preview = await request("/plans/preview", { goalId: goal._id }, 200);
    const base = { goalId: goal._id, goalVersion: preview.goalVersion, generatedPlan: "Day 1" };
    const before = await countPlans();
    await request("/plans/confirm", { ...base, generatedPlan: "   " }, 400);
    await request("/plans/confirm", { ...base, generatedPlan: "x".repeat(50001) }, 400);
    await request("/plans/confirm", { ...base, generatedPlan: 7 }, 400);
    await request("/plans/confirm", { ...base, goalVersion: undefined }, 400);
    await request("/plans/confirm", { ...base, goalVersion: "yesterday" }, 400);
    await request("/plans/confirm", { ...base, previewId: "not-a-uuid" }, 400);
    await request("/plans/confirm", { ...base, goalId: "0".repeat(24) }, 404);
    assert.equal(await countPlans(), before);
    await request("/plans/confirm", { ...base, generatedPlan: "x".repeat(50000) }, 201);
  });

  await t.test("empty or failed model answer: 502 and no saved plan", async () => {
    const before = await countPlans();
    nextAnswer = () => "   ";
    await request("/plans/preview", { goalId: goal._id }, 502);
    nextAnswer = () => new Error("quota exceeded");
    await request("/plans/preview", { goalId: goal._id }, 502);
    nextAnswer = () => undefined;
    await request("/plans/preview", { goalId: goal._id }, 502);
    assert.equal(await countPlans(), before);
    nextAnswer = () => "Day 1: Hooks";
  });

  await t.test("database failure gives a controlled 500", async (st) => {
    st.mock.method(StudyGoal, "findOne", () => Promise.reject(Object.assign(new Error("db down"), { name: "MongoNetworkError" })));
    const res = await request("/plans/preview", { goalId: goal._id }, 500);
    assert.deepEqual(res, { error: "Server error" });
  });

  await t.test("another account cannot preview or confirm this goal", async () => {
    const owner = cookie;
    await request("/auth/signup", { email: "other@example.com", password: "classroom-demo" }, 201);
    await request("/plans/preview", { goalId: goal._id }, 404);
    await request("/plans/confirm", { goalId: goal._id, goalVersion: new Date().toISOString(), generatedPlan: "Day 1" }, 404);
    cookie = owner;
  });
});
