import express from "express";
import { validId, validPrompt, MAX_PROMPT } from "./validation.js";
import { askTutor, ModelError } from "./tutorService.js";

// store and llm are injected so the same app runs stateless, array or Map memory, and tests need no API key.
export function createApp({ store, llm, trace }) {
  const app = express();
  app.use(express.json({ limit: "32kb" }));

  app.get("/health", (req, res) => res.json({ status: "ok", memory: store.name }));

  app.post("/api/tutor/chat", async (req, res, next) => {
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
        return res.status(502).json({ error: "AI service failed. Your history was not changed." });
      }
      next(error);
    }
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
    res.status(500).json({ error: "Server error" });
  });
  return app;
}
