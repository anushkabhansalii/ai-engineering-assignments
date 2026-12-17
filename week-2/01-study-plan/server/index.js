import "dotenv/config";
import { connectDB } from "./config/db.js";
import { createApp } from "./app.js";
import { User, Session } from "./models/User.js";
import StudyPlan from "./models/StudyPlan.js";

try {
  await connectDB();
  await Promise.all([User.init(), Session.init(), StudyPlan.init()]);
  const port = process.env.PORT || 8001;
  createApp().listen(port, () => console.log("API listening on", port));
} catch (err) {
  console.error("Database startup failed:", err.name);
  process.exit(1);
}
