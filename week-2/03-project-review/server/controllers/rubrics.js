import Rubric from "../models/Rubric.js";
import { validateRubric } from "../services/validation.js";

export async function createRubric(req, res) {
  const errors = validateRubric(req.body);
  if (errors.length) return res.status(400).json({ error: "Invalid rubric", details: errors });
  const { title, criteria, assignmentInstructions } = req.body;
  const rubric = await Rubric.create({
    title,
    assignmentInstructions,
    criteria: criteria.map(({ name, description }) => ({ name, description })),
  });
  res.status(201).json(rubric);
}

export async function listRubrics(req, res) {
  res.json(await Rubric.find().sort({ createdAt: -1 }).lean());
}
