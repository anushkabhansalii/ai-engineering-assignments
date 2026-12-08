import express from "express";
import { validateEvaluationRequest } from "./validation.js";
import { SYSTEM_PROMPT, buildHumanMessage } from "./prompt.js";
import { extractText } from "./extractText.js";

// llm is any LangChain chat model. Injected so tests can use a fake model.
export function createApp({ llm }) {
  const app = express();
  app.use(express.json({ limit: "50kb" }));

  app.get("/health", (req, res) => res.json({ status: "ok" }));

  app.post("/interview/evaluate", async (req, res) => {
    const errors = validateEvaluationRequest(req.body);
    if (errors.length) {
      return res.status(400).json({ error: "Invalid request", details: errors });
    }

    try {
      // Plain llm.invoke(): this task needs evaluation only, no agent or tools.
      const aiMessage = await llm.invoke([
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: buildHumanMessage(req.body) },
      ], { signal: AbortSignal.timeout(Number(process.env.LLM_TIMEOUT_MS) || 45000) });
      const text = extractText(aiMessage);
      if (!text) {
        return res.status(502).json({ error: "AI service returned an empty response" });
      }
      return res.status(200).json({ response: text });
    } catch (error) {
      console.error("LangChain call failed:", error.message);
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
