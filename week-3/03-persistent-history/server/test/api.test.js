import { test } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import { createApp } from "../src/app.js";
import { createMongoStore } from "../src/mongoStore.js";
import Conversation from "../src/models/Conversation.js";
import Message from "../src/models/Message.js";
import { connectTestDb } from "./helpers/mongo.js";

// Answers from the user messages it actually receives, so stored history is observable.
function recordingModel() {
  const model = {
    inputs: [],
    failWith: null,
    async invoke(messages) {
      model.inputs.push(messages.map((m) => ({ ...m })));
      if (model.failWith) {
        const value = model.failWith;
        model.failWith = null;
        if (value instanceof Error) throw value;
        return { content: value };
      }
      const said = messages.filter((m) => m.role === "user").map((m) => m.content).join(" ");
      const lang = /Python/.test(said) ? "Python" : /JavaScript/.test(said) ? "JavaScript" : "unknown";
      return { content: `Your preferred language: ${lang}` };
    },
  };
  return model;
}

async function startServer(t, llm) {
  const server = createApp({ store: createMongoStore(), llm }).listen(0, "127.0.0.1");
  await new Promise((r) => server.once("listening", r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = async (method, path, body, status) => {
    const res = await fetch(base + path, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await res.text();
    assert.equal(res.status, status, `${method} ${path} -> ${res.status} ${text}`);
    return text ? JSON.parse(text) : null;
  };
  return {
    stop: () => new Promise((r) => server.close(r)),
    chat: (conversationId, prompt, status = 200) => call("POST", "/api/tutor/chat", { conversationId, prompt }, status),
    list: (status = 200) => call("GET", "/api/conversations", undefined, status),
    messages: (id, status = 200) => call("GET", `/api/conversations/${id}/messages`, undefined, status),
    clear: (id, status = 204) => call("DELETE", `/api/tutor/conversations/${id}`, undefined, status),
  };
}

test("persistent conversation history against a real MongoDB", async (t) => {
  const db = await connectTestDb(t);
  await Message.init();
  const llm = recordingModel();
  let app = await startServer(t, llm);
  const A = "3f2c1e9a-8b7d-4c6e-9f10-1a2b3c4d5e6f";
  const B = "chat_B-2";

  await t.test("compound index on conversationId, createdAt, _id exists", async () => {
    const keys = (await Message.collection.indexes()).map((i) => JSON.stringify(i.key));
    assert.ok(keys.includes(JSON.stringify({ conversationId: 1, createdAt: 1, _id: 1 })), keys.join(" "));
  });

  await t.test("fresh ID, first successful turn: one conversation and two messages", async () => {
    const res = await app.chat(A, "My preferred language is JavaScript.");
    assert.deepEqual(res, { conversationId: A, response: "Your preferred language: JavaScript" });
    assert.equal(await Conversation.countDocuments({ _id: A }), 1);
    assert.equal(await Message.countDocuments({ conversationId: A }), 2);
    const convo = await Conversation.findById(A).lean();
    assert.equal(convo.title, "My preferred language is JavaScript.");
  });

  await t.test("second turn, same ID: same metadata and original title, four messages, updatedAt advances", async () => {
    const before = await Conversation.findById(A).lean();
    await new Promise((r) => setTimeout(r, 10));
    await app.chat(A, "Which language do I prefer? Please answer in one word, this is a long follow-up that would make a different title.");
    const after = await Conversation.findById(A).lean();
    assert.equal(await Conversation.countDocuments(), 1);
    assert.equal(await Message.countDocuments({ conversationId: A }), 4);
    assert.equal(after.title, before.title, "title kept from the first turn");
    assert.ok(after.updatedAt > before.updatedAt);
    assert.equal(after.createdAt.getTime(), before.createdAt.getTime());
    assert.deepEqual(llm.inputs.at(-1).map((m) => m.role), ["system", "user", "assistant", "user"]);
  });

  await t.test("title is the first prompt truncated to 100 characters", async () => {
    const long = "x".repeat(150);
    await app.chat("long-title", long);
    assert.equal((await Conversation.findById("long-title").lean()).title.length, 100);
  });

  await t.test("restart backend (new app, new store, reconnect) and reuse the ID: stored history informs the answer", async () => {
    await app.stop();
    await mongoose.disconnect();
    await mongoose.connect(db.uri, { dbName: db.dbName });
    app = await startServer(t, llm);
    const res = await app.chat(A, "Remind me which language I prefer.");
    assert.equal(res.response, "Your preferred language: JavaScript");
    assert.equal(llm.inputs.at(-1).length, 6, "system + 4 stored + current");
  });

  await t.test("different ID gets none of the first conversation's messages", async () => {
    await app.chat(B, "My preferred language is Python.");
    const res = await app.chat(B, "Which language do I prefer?");
    assert.equal(res.response, "Your preferred language: Python");
    assert.ok(!llm.inputs.at(-1).some((m) => m.content.includes("JavaScript")));
  });

  await t.test("list conversations: id/title/updatedAt only, latest activity first", async () => {
    await new Promise((r) => setTimeout(r, 10));
    await app.chat(A, "One more question.");
    const rows = await app.list();
    assert.deepEqual(rows.map((r) => r.id), [A, B, "long-title"]);
    assert.deepEqual(Object.keys(rows[0]).sort(), ["id", "title", "updatedAt"]);
  });

  await t.test("read messages: chronological role/content; unknown 404; invalid 400; no model call", async () => {
    const calls = llm.inputs.length;
    const res = await app.messages(A);
    assert.equal(res.conversationId, A);
    assert.equal(res.messages.length, 8);
    assert.deepEqual(res.messages[0], { role: "user", content: "My preferred language is JavaScript." });
    assert.deepEqual(res.messages.map((m) => m.role), ["user", "assistant", "user", "assistant", "user", "assistant", "user", "assistant"]);
    await app.messages("does-not-exist", 404);
    await app.messages("bad%20id", 400);
    assert.equal(llm.inputs.length, calls);
  });

  await t.test("equal timestamps are ordered by _id", async () => {
    const at = new Date("2026-12-17T10:00:00Z");
    await Conversation.create({ _id: "tie", title: "tie" });
    const docs = ["first", "second", "third"].map((content, i) => ({
      _id: new mongoose.Types.ObjectId(),
      conversationId: "tie",
      role: i % 2 ? "assistant" : "user",
      content,
      createdAt: at,
      updatedAt: at,
    }));
    // Insert out of order on purpose; the read must still follow _id.
    await Message.collection.insertMany([docs[2], docs[0], docs[1]]);
    assert.deepEqual((await app.messages("tie")).messages.map((m) => m.content), ["first", "second", "third"]);
  });

  await t.test("provider failure or empty answer: 502 and nothing written", async () => {
    const counts = [await Conversation.countDocuments(), await Message.countDocuments()];
    llm.failWith = new Error("quota");
    await app.chat("fresh-fail", "hello", 502);
    llm.failWith = "  ";
    await app.chat(A, "hello", 502);
    assert.deepEqual([await Conversation.countDocuments(), await Message.countDocuments()], counts);
    await app.messages("fresh-fail", 404);
  });

  await t.test("invalid input: 400 before any database or model work", async () => {
    const calls = llm.inputs.length;
    await app.chat("", "hi", 400);
    await app.chat("x".repeat(101), "hi", 400);
    await app.chat(A, "   ", 400);
    await app.chat(A, undefined, 400);
    assert.equal(llm.inputs.length, calls);
  });

  await t.test("delete removes one conversation and its messages only", async () => {
    await app.clear(B);
    await app.messages(B, 404);
    assert.equal(await Message.countDocuments({ conversationId: B }), 0);
    assert.equal((await app.messages(A)).messages.length, 8);
  });

  await t.test("database unavailable: controlled 500 and no false success", async () => {
    const calls = llm.inputs.length;
    mongoose.set("bufferCommands", false);
    await mongoose.disconnect();
    try {
      const res = await app.chat(A, "Is the database up?", 500);
      assert.match(res.error, /Database error/);
      await app.list(500);
      await app.messages(A, 500);
      assert.equal(llm.inputs.length, calls, "history read failed before the model call");
    } finally {
      mongoose.set("bufferCommands", true);
      await mongoose.connect(db.uri, { dbName: db.dbName });
    }
    assert.equal((await app.messages(A)).messages.length, 8, "nothing partial was written");
  });

  await t.test("database write failure after a successful model call: 500, not 200", async (st) => {
    st.mock.method(Message, "insertMany", () => Promise.reject(Object.assign(new Error("write failed"), { name: "MongoServerError" })));
    const res = await app.chat(A, "This answer cannot be saved.", 500);
    assert.match(res.error, /not saved/);
  });

  await app.stop();
});
