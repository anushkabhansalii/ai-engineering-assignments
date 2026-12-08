import express from "express";
import { validateSupportRequest } from "./validation.js";
import { buildSupportPrompt } from "./prompt.js";

// generateReply(prompt) => Promise<string>. Injected so the app can be tested without a real API key.
export function createApp({ generateReply }) {
  const app = express();
  app.use(express.json({ limit: "20kb" }));

  app.get("/health", (req, res) => res.json({ status: "ok" }));

  app.post("/support/reply", async (req, res) => {
    // Validate before any paid model call.
    const errors = validateSupportRequest(req.body);
    if (errors.length) {
      return res.status(400).json({ error: "Invalid request", details: errors });
    }

    try {
      const prompt = buildSupportPrompt(req.body);
      const text = (await generateReply(prompt))?.trim();
      if (!text) {
        return res.status(502).json({ error: "AI service returned an empty response" });
      }
      return res.status(200).json({ response: text });
    } catch (error) {
      console.error("Gemini call failed:", error.message);
      return res.status(502).json({ error: "AI service failed" });
    }
  });

  app.use((req, res) => res.status(404).json({ error: "Route not found" }));

  // Malformed JSON bodies end up here.
  app.use((err, req, res, next) => {
    if (err.type === "entity.parse.failed") {
      return res.status(400).json({ error: "Request body must be valid JSON" });
    }
    if (err.type === "entity.too.large") {
      return res.status(413).json({ error: "Request body too large" });
    }
    console.error("Unexpected error:", err.message);
    return res.status(500).json({ error: "Internal server error" });
  });

  return app;
}
