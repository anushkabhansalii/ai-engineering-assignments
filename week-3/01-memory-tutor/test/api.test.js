import { test } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/app.js";
import { createStore } from "../src/memory/index.js";
import { TUTOR_SYSTEM_PROMPT } from "../src/prompt.js";

// A scripted model that answers from what it is actually sent, so memory behaviour is observable.
function recordingModel() {
  const inputs = [];
  let failNext = null;
  return {
    inputs,
    fail(value) {
      failNext = value;
    },
    async invoke(messages) {
      inputs.push(messages.map((m) => ({ ...m })));
      if (failNext !== null) {
        const value = failNext;
        failNext = null;
        if (value instanceof Error) throw value;
        return { content: value };
      }
      const said = messages.filter((m) => m.role === "user").map((m) => m.content).join(" ");
      const lang = /Python/.test(said) ? "Python" : /JavaScript/.test(said) ? "JavaScript" : "unknown";
      return { content: `Your preferred language: ${lang}` };
    },
  };
}

async function withApp(mode, fn) {
  const llm = recordingModel();
  const store = createStore(mode);
  const server = createApp({ store, llm }).listen(0);
  await new Promise((r) => server.once("listening", r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const chat = async (conversationId, prompt, status = 200, raw) => {
    const res = await fetch(`${base}/api/tutor/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: raw ?? JSON.stringify({ conversationId, prompt }),
    });
    assert.equal(res.status, status);
    return res.json();
  };
  const clear = (id) => fetch(`${base}/api/tutor/conversations/${id}`, { method: "DELETE" });
  try {
    await fn({ chat, clear, llm, store });
  } finally {
    server.close();
  }
}

test("stateless stage: follow-ups cannot see earlier turns", async () => {
  await withApp("stateless", async ({ chat, llm }) => {
    await chat("chat-A", "My preferred language is JavaScript.");
    const res = await chat("chat-A", "Which language do I prefer?");
    assert.equal(res.response, "Your preferred language: unknown");
    assert.deepEqual(llm.inputs[1].map((m) => m.role), ["system", "user"]);
  });
});

test("array stage: chat B receives chat A's history (shared-history risk)", async () => {
  await withApp("array", async ({ chat, llm }) => {
    await chat("chat-A", "My preferred language is JavaScript.");
    await chat("chat-B", "Which language do I prefer?");
    assert.ok(llm.inputs[1].some((m) => m.content.includes("JavaScript")), "A's message leaked into B's model input");
  });
});

test("Map stage: A recalls JavaScript, B recalls Python, no cross-talk", async () => {
  await withApp("map", async ({ chat, llm }) => {
    await chat("chat-A", "My preferred language is JavaScript.");
    await chat("chat-B", "My preferred language is Python.");
    const a = await chat("chat-A", "Which language do I prefer?");
    const b = await chat("chat-B", "Which language do I prefer?");
    assert.deepEqual(a, { conversationId: "chat-A", response: "Your preferred language: JavaScript" });
    assert.deepEqual(b, { conversationId: "chat-B", response: "Your preferred language: Python" });
    const bInput = llm.inputs[3];
    assert.ok(!bInput.some((m) => m.content.includes("JavaScript")));
  });
});

test("model input order: system, matching history in order, current prompt exactly once", async () => {
  await withApp("map", async ({ chat, llm }) => {
    await chat("chat-A", "I am a beginner learning closures. Explain with a small example.");
    await chat("chat-A", "Simplify the previous example.");
    const input = llm.inputs[1];
    assert.deepEqual(input.map((m) => m.role), ["system", "user", "assistant", "user"]);
    assert.equal(input[0].content, TUTOR_SYSTEM_PROMPT);
    assert.equal(input[2].content, "Your preferred language: unknown", "previous assistant reply is included");
    assert.equal(input.filter((m) => m.content === "Simplify the previous example.").length, 1);
  });
});

test("DELETE clears only the selected conversation and returns 204", async () => {
  await withApp("map", async ({ chat, clear, llm }) => {
    await chat("chat-A", "My preferred language is JavaScript.");
    await chat("chat-B", "My preferred language is Python.");
    assert.equal((await clear("chat-A")).status, 204);
    await chat("chat-A", "Which language do I prefer?");
    assert.deepEqual(llm.inputs.at(-1).map((m) => m.role), ["system", "user"], "A starts empty after clear");
    const b = await chat("chat-B", "Which language do I prefer?");
    assert.equal(b.response, "Your preferred language: Python", "B unaffected");
    assert.equal((await clear("bad id!")).status, 400);
    assert.equal((await clear("never-used")).status, 204);
  });
});

test("restart: a new process/store has no previous Map history", async () => {
  await withApp("map", async ({ chat }) => {
    await chat("chat-A", "My preferred language is JavaScript.");
  });
  await withApp("map", async ({ chat, llm }) => {
    await chat("chat-A", "Which language do I prefer?");
    assert.equal(llm.inputs[0].length, 2);
  });
});

test("invalid input: 400 and the model is never called", async () => {
  await withApp("map", async ({ chat, llm }) => {
    await chat(undefined, "hi", 400);
    await chat("", "hi", 400);
    await chat("has space", "hi", 400);
    await chat("x".repeat(101), "hi", 400);
    await chat("chat-A", "", 400);
    await chat("chat-A", "   ", 400);
    await chat("chat-A", 42, 400);
    await chat("chat-A", "x".repeat(4001), 400);
    await chat(null, null, 400, "{not json");
    assert.equal(llm.inputs.length, 0);
  });
});

test("model failure or empty answer: 502 and history unchanged", async () => {
  await withApp("map", async ({ chat, llm, store }) => {
    await chat("chat-A", "My preferred language is JavaScript.");
    llm.fail(new Error("quota exceeded"));
    await chat("chat-A", "This turn fails.", 502);
    llm.fail("   ");
    await chat("chat-A", "This turn is empty.", 502);
    assert.equal(store.getHistory("chat-A").length, 2);
    await chat("chat-A", "Which language do I prefer?");
    assert.ok(!llm.inputs.at(-1).some((m) => /fails|empty/.test(m.content)), "failed prompts never enter history");
  });
});
