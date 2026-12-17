import express from "express";
import { validId, validPrompt, MAX_PROMPT } from "./validation.js";
import { askTutor, ModelError } from "./tutorService.js";
import Conversation from "./models/Conversation.js";

export function createApp({ store, llm, trace }) {
  const app = express();
  app.use(express.json({ limit: "32kb" }));

  app.get("/health", (req, res) => res.json({ status: "ok", memory: store.name }));

  // Same request/response contract as Week 3/01.
  app.post("/api/tutor/chat", async (req, res) => {
    const { conversationId, prompt } = req.body ?? {};
    if (!validId(conversationId)) {
      return res.status(400).json({ error: "conversationId must be 1-100 letters, digits, hyphens or underscores" });
    }
    if (!validPrompt(prompt)) {
      return res.status(400).json({ error: `prompt must be 1-${MAX_PROMPT} characters and not blank` });
    }
    try {
      const response = await askTutor({ store, llm, conversationId, prompt: prompt.trim(), trace });
      res.json({ conversationId, response });
    } catch (error) {
      if (error instanceof ModelError) {
        console.error(error.message);
        return res.status(502).json({ error: "AI service failed. Nothing was saved." });
      }
      // Database read or write failed: never report success.
      console.error("Database error:", error.name);
      res.status(500).json({ error: "Database error. The turn was not saved." });
    }
  });

  // History APIs: plain database reads, no model call.
  app.get("/api/conversations", async (req, res) => {
    const rows = await Conversation.find().sort({ updatedAt: -1, _id: 1 }).select({ title: 1, updatedAt: 1 }).lean();
    res.json(rows.map((c) => ({ id: c._id, title: c.title, updatedAt: c.updatedAt })));
  });

  app.get("/api/conversations/:id/messages", async (req, res) => {
    const { id } = req.params;
    if (!validId(id)) return res.status(400).json({ error: "Invalid conversation ID" });
    if (!(await Conversation.exists({ _id: id }))) return res.status(404).json({ error: "Conversation not found" });
    res.json({ conversationId: id, messages: await store.getHistory(id) });
  });

  app.delete("/api/tutor/conversations/:id", async (req, res) => {
    if (!validId(req.params.id)) return res.status(400).json({ error: "Invalid conversation ID" });
    await store.clear(req.params.id);
    res.status(204).end();
  });

  app.use((req, res) => res.status(404).json({ error: "Route not found" }));
  app.use((err, req, res, next) => {
    if (err.type === "entity.parse.failed") return res.status(400).json({ error: "Request body must be valid JSON" });
    if (err.type === "entity.too.large") return res.status(413).json({ error: "Request body too large" });
    console.error("Server error:", err.name);
    res.status(500).json({ error: "Database or server error" });
  });
  return app;
}
