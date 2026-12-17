import express from "express";
import cors from "cors";
import api from "./routes/api.js";

export function createApp() {
  const app = express();
  app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5174" }));
  app.use(express.json({ limit: "50kb" }));
  app.get("/", (req, res) => res.json({ message: "Interview prep API is running" }));
  app.use("/api", api);
  app.use((req, res) => res.status(404).json({ error: "Route not found" }));
  app.use((err, req, res, next) => {
    if (err.type === "entity.parse.failed") return res.status(400).json({ error: "Request body must be valid JSON" });
    if (err.type === "entity.too.large") return res.status(413).json({ error: "Request body too large" });
    if (err.name === "ValidationError" || err.name === "CastError") return res.status(400).json({ error: err.message });
    console.error("Server error:", err.name);
    res.status(500).json({ error: "Database or server error" });
  });
  return app;
}
