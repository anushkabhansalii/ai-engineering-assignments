import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import goals from "./routes/goals.js";
import plans from "./routes/plans.js";
import ai from "./routes/ai.js";
import auth, { apiGuard, requireUser } from "./routes/auth.js";

// Builds the Express app without connecting to MongoDB, so tests can reuse it.
export function createApp() {
  const app = express();
  app.use(cors({ credentials: true, origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
  app.use(express.json({ limit: "100kb" }));
  app.get("/", (req, res) => res.json({ message: "StudyPilot API is running" }));
  app.use("/api", cookieParser(), apiGuard);
  app.use("/api/auth", auth);
  app.use("/api", requireUser);
  app.use("/api/goals", goals);
  app.use("/api/plans", plans);
  app.use("/api/ai", ai);
  app.use((req, res) => res.status(404).json({ error: "Route not found" }));
  app.use((err, req, res, next) => {
    if (err.type === "entity.parse.failed") return res.status(400).json({ error: "Request body must be valid JSON" });
    if (
      err.name === "ValidationError" ||
      err.name === "CastError" ||
      err.status === 400
    )
      return res.status(400).json({ error: err.message });
    // Database and other unexpected failures. Log the type only, never request data.
    console.error("Server error:", err.name);
    res.status(500).json({ error: "Server error" });
  });
  return app;
}
