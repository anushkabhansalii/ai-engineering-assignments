import express from "express";
import { runAgent } from "./runAgent.js";

const MAX_PROMPT = 1000;

export function createApp({ agent }) {
  const app = express();
  app.use(express.json({ limit: "10kb" }));

  app.get("/health", (req, res) => res.json({ status: "ok" }));

  app.post("/expenses/chat", async (req, res) => {
    const { prompt, confirmAddExpense } = req.body ?? {};
    if (typeof prompt !== "string" || !prompt.trim()) {
      return res.status(400).json({ error: "A non-empty prompt string is required" });
    }
    if (prompt.length > MAX_PROMPT) {
      return res.status(400).json({ error: `prompt must be at most ${MAX_PROMPT} characters` });
    }
    if (confirmAddExpense !== undefined && typeof confirmAddExpense !== "boolean") {
      return res.status(400).json({ error: "confirmAddExpense must be a boolean when provided" });
    }

    try {
      // Write permission comes from the client request, never from the model.
      const { text } = await runAgent(agent, prompt.trim(), {
        configurable: { allowExpenseWrites: confirmAddExpense === true },
      });
      if (!text) return res.status(502).json({ error: "AI service returned an empty response" });
      return res.status(200).json({ response: text });
    } catch (error) {
      console.error("Agent call failed:", error.message);
      return res.status(502).json({ error: "AI service failed" });
    }
  });

  app.use((req, res) => res.status(404).json({ error: "Route not found" }));
  app.use((err, req, res, next) => {
    if (err.type === "entity.parse.failed") return res.status(400).json({ error: "Request body must be valid JSON" });
    if (err.type === "entity.too.large") return res.status(413).json({ error: "Request body too large" });
    console.error("Unexpected error:", err.message);
    return res.status(500).json({ error: "Internal server error" });
  });
  return app;
}
