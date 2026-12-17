import Rubric from "../models/Rubric.js";
import Submission from "../models/Submission.js";
import { isObjectId, validateSubmission } from "../services/validation.js";

export async function createSubmission(req, res) {
  const errors = validateSubmission(req.body);
  if (errors.length) return res.status(400).json({ error: "Invalid submission", details: errors });
  const { rubricId, projectName, summary, codeExcerpt = "" } = req.body;
  if (!(await Rubric.exists({ _id: rubricId }))) return res.status(404).json({ error: "Rubric not found" });
  const submission = await Submission.create({ rubricId, projectName, summary, codeExcerpt });
  res.status(201).json(submission);
}

export async function listSubmissions(req, res) {
  res.json(await Submission.find().populate("rubricId", "title").sort({ createdAt: -1 }).lean());
}

// Shared by the review routes: 400 for a bad ID, 404 when missing.
export async function findSubmission(req, res) {
  if (!isObjectId(req.params.id)) {
    res.status(400).json({ error: "Invalid submission ID" });
    return null;
  }
  const submission = await Submission.findById(req.params.id).lean();
  if (!submission) res.status(404).json({ error: "Submission not found" });
  return submission;
}
