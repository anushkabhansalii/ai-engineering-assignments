// Dependency-free unit tests for the memory stores (Week 3 bonus).
import { test } from "node:test";
import assert from "node:assert/strict";
import { createStore } from "../src/memory/index.js";
import { validId, validPrompt } from "../src/validation.js";

test("Map store keeps conversations isolated and ordered", () => {
  const store = createStore("map");
  assert.deepEqual(store.getHistory("chat-A"), [], "unseen ID starts empty");
  store.saveTurn("chat-A", "My preferred language is JavaScript.", "Noted: JavaScript.");
  store.saveTurn("chat-B", "My preferred language is Python.", "Noted: Python.");
  store.saveTurn("chat-A", "Explain closures.", "A closure is...");
  assert.deepEqual(store.getHistory("chat-A").map((m) => [m.role, m.content]), [
    ["user", "My preferred language is JavaScript."],
    ["assistant", "Noted: JavaScript."],
    ["user", "Explain closures."],
    ["assistant", "A closure is..."],
  ]);
  assert.equal(store.getHistory("chat-B").length, 2);
  assert.ok(!JSON.stringify(store.getHistory("chat-B")).includes("JavaScript"));
});

test("Map store: clearing one conversation leaves the others intact", () => {
  const store = createStore("map");
  store.saveTurn("a", "1", "2");
  store.saveTurn("b", "3", "4");
  store.clear("a");
  assert.deepEqual(store.getHistory("a"), []);
  assert.equal(store.getHistory("b").length, 2);
  store.clear("never-existed");
  assert.equal(store.size(), 1);
});

test("Map store returns copies, so callers cannot change stored history", () => {
  const store = createStore("map");
  store.saveTurn("a", "q", "r");
  const copy = store.getHistory("a");
  copy.push({ role: "user", content: "injected" });
  copy[0].content = "edited";
  assert.deepEqual(store.getHistory("a").map((m) => m.content), ["q", "r"]);
});

test("array store demonstrates the shared-history risk with synthetic data", () => {
  const store = createStore("array");
  store.saveTurn("chat-A", "My preferred language is JavaScript.", "ok");
  // Chat B has never sent anything, yet it receives chat A's messages.
  assert.equal(store.getHistory("chat-B")[0].content, "My preferred language is JavaScript.");
  store.clear("chat-B");
  assert.deepEqual(store.getHistory("chat-A"), [], "clearing B also wiped A");
});

test("stateless store never returns history", () => {
  const store = createStore("stateless");
  store.saveTurn("a", "q", "r");
  assert.deepEqual(store.getHistory("a"), []);
});

test("unknown memory mode is rejected", () => {
  assert.throws(() => createStore("redis"), /MEMORY_MODE/);
});

test("ID and prompt validation", () => {
  for (const id of ["chat-1", "a", "A_b-9", "x".repeat(100), "3f2c1e9a-8b7d-4c6e-9f10-1a2b3c4d5e6f"]) assert.ok(validId(id), id);
  for (const id of ["", "x".repeat(101), "has space", "semi;colon", "../etc", 5, null, undefined]) assert.equal(validId(id), false, String(id));
  assert.ok(validPrompt("hi"));
  for (const p of ["", "   ", 7, undefined, "x".repeat(4001)]) assert.equal(validPrompt(p), false);
});
