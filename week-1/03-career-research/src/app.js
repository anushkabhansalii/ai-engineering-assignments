import express from "express";
import { validateCareerRequest } from "./validation.js";
import { buildUserMessage } from "./agent.js";
import { runAgent } from "./runAgent.js";
import { enforceGrounding } from "./sources.js";

export function createApp({ agent }) {
  const app = express();
  app.use(express.json({ limit: "20kb" }));

  app.get("/health", (req, res) => res.json({ status: "ok" }));

  app.post("/career/analyze", async (req, res) => {
    const errors = validateCareerRequest(req.body);
    if (errors.length) return res.status(400).json({ error: "Invalid request", details: errors });

    try {
      const { text, messages } = await runAgent(agent, buildUserMessage(req.body));
      if (!text) return res.status(502).json({ error: "AI service returned an empty response" });
      const grounded = enforceGrounding(text, messages);
      console.log(`[career] searches=${grounded.searchCalls} successful=${grounded.successfulSearches} removedUrls=${grounded.removedUrls.length}`);
      return res.status(200).json({ response: grounded.text });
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
