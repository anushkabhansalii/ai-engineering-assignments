import "dotenv/config";
import { connectDB } from "./config/db.js";
import { createApp } from "./app.js";
import { model } from "./services/llm.service.js";

try {
  await connectDB();
  const port = process.env.PORT || 8002;
  createApp().listen(port, () => console.log(`Interview prep API on http://localhost:${port} (model: ${model})`));
} catch (err) {
  console.error("Startup failed:", err.message);
  process.exit(1);
}
