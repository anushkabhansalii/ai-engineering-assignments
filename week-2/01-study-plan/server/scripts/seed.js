// Seeds a synthetic student with the Week 2 React goal.
// Usage: npm run seed   (uses MONGO_URI from .env)
import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { User } from "../models/User.js";
import StudyGoal from "../models/StudyGoal.js";
import { hashPassword } from "../services/auth.service.js";

const email = process.env.SEED_EMAIL || "student@example.com";
const password = process.env.SEED_PASSWORD || "classroom-demo";

await connectDB();
let user = await User.findOne({ email });
if (!user) user = await User.create({ email, passwordHash: await hashPassword(password) });

const deadline = new Date();
deadline.setUTCHours(0, 0, 0, 0);
deadline.setUTCDate(deadline.getUTCDate() + 4);

const goal = await StudyGoal.create({
  owner: user._id,
  subject: "React",
  topics: ["Hooks", "Routing", "Redux"],
  deadline,
  hoursPerDay: 1.5,
  proficiency: "Beginner",
});
console.log(`Seeded goal ${goal.id} for ${email} (deadline ${deadline.toISOString().slice(0, 10)})`);
await mongoose.disconnect();
