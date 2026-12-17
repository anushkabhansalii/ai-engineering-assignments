// Seeds the mock rubric and two synthetic submissions (no real student data).
import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import Rubric from "../models/Rubric.js";
import Submission from "../models/Submission.js";

await connectDB();
const rubric = await Rubric.create({
  title: "Express Todo API",
  assignmentInstructions: "Build a REST API for todos with create, list and delete routes. Validate input and handle errors.",
  criteria: [
    { name: "Functionality", description: "Create, list and delete todos work as specified." },
    { name: "Validation", description: "Rejects missing or invalid fields with 400." },
    { name: "Error handling", description: "Unexpected failures return a controlled error response." },
    { name: "Code organization", description: "Routes, controllers and data access are separated." },
  ],
});
const full = await Submission.create({
  rubricId: rubric._id,
  projectName: "todo-api (synthetic student A)",
  summary: "Express API with POST /todos, GET /todos and DELETE /todos/:id. Titles are validated.",
  codeExcerpt: `app.post("/todos", (req, res) => {
  if (typeof req.body.title !== "string" || !req.body.title.trim()) {
    return res.status(400).json({ error: "title required" });
  }
  todos.push({ id: nextId++, title: req.body.title.trim() });
  res.status(201).json(todos.at(-1));
});`,
});
const summaryOnly = await Submission.create({
  rubricId: rubric._id,
  projectName: "todo-api (synthetic student B)",
  summary: "I built the todo API and it works well. All routes are done.",
});
console.log(`Rubric ${rubric.id}\nSubmission with code ${full.id}\nSummary-only submission ${summaryOnly.id}`);
await mongoose.disconnect();
