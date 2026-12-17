// Seeds two synthetic profiles so difficulty differences can be compared.
import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import InterviewProfile from "../models/InterviewProfile.js";

await connectDB();
const rows = await InterviewProfile.insertMany([
  { role: "Frontend Developer", experienceLevel: "Intermediate", topics: ["JavaScript", "React", "Browser APIs"] },
  { role: "Frontend Developer", experienceLevel: "Beginner", topics: ["JavaScript", "React", "Browser APIs"] },
  { role: "Frontend Developer", experienceLevel: "Advanced", topics: ["JavaScript", "React", "Browser APIs"] },
]);
for (const p of rows) console.log(`${p.id}  ${p.role} (${p.experienceLevel})`);
await mongoose.disconnect();
