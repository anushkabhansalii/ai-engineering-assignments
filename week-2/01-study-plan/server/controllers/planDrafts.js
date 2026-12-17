import { randomUUID } from "node:crypto";
import StudyGoal from "../models/StudyGoal.js";
import StudyPlan from "../models/StudyPlan.js";
import { generateStudyPlan } from "../services/planner.service.js";
import { planWindow } from "../services/planWindow.service.js";

const MAX_PLAN_CHARS = 50000;
const isObjectId = (value) => typeof value === "string" && /^[a-f0-9]{24}$/i.test(value);
const isUuid = (value) =>
  typeof value === "string" && /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i.test(value);

// Database lookups throw on connection errors; those reach the global 500 handler.
async function findGoal(req, goalId) {
  return StudyGoal.findOne({ _id: goalId, owner: req.owner });
}

// POST /api/plans/preview  { goalId }
// Generates a draft with Gemini. Never writes to MongoDB.
export async function previewPlan(req, res) {
  const { goalId } = req.body ?? {};
  if (!isObjectId(goalId)) return res.status(400).json({ error: "A valid goal ID is required" });

  const goal = await findGoal(req, goalId);
  if (!goal) return res.status(404).json({ error: "Study goal not found" });

  // Deadline and hours come from the database, never from the client.
  const window = planWindow(goal);
  if (window.error) return res.status(400).json({ error: window.error });

  let generatedPlan;
  try {
    generatedPlan = await generateStudyPlan(goal, window.days, window.availableHours);
  } catch (error) {
    console.error("Plan preview failed:", error.message);
    return res.status(502).json({ error: "AI service failed to generate a plan. Try again." });
  }

  res.json({
    goalId: goal.id,
    days: window.days,
    availableHours: window.availableHours,
    goalVersion: goal.updatedAt.toISOString(),
    previewId: randomUUID(),
    generatedPlan,
  });
}

// POST /api/plans/confirm  { goalId, goalVersion, generatedPlan, previewId? }
// Saves the student-approved draft. Does not call Gemini again.
export async function confirmPlan(req, res) {
  const { goalId, goalVersion, generatedPlan, previewId } = req.body ?? {};
  if (!isObjectId(goalId)) return res.status(400).json({ error: "A valid goal ID is required" });
  if (typeof goalVersion !== "string" || Number.isNaN(Date.parse(goalVersion))) {
    return res.status(400).json({ error: "goalVersion from the preview is required" });
  }
  if (typeof generatedPlan !== "string" || !generatedPlan.trim()) {
    return res.status(400).json({ error: "The approved plan text cannot be empty" });
  }
  if (generatedPlan.length > MAX_PLAN_CHARS) {
    return res.status(400).json({ error: `The plan must be at most ${MAX_PLAN_CHARS} characters` });
  }
  if (previewId !== undefined && !isUuid(previewId)) {
    return res.status(400).json({ error: "previewId must be the UUID returned by preview" });
  }

  const goal = await findGoal(req, goalId);
  if (!goal) return res.status(404).json({ error: "Study goal not found" });

  if (goal.updatedAt.toISOString() !== goalVersion) {
    return res.status(409).json({ error: "This goal changed after the preview. Generate a new preview." });
  }

  // The date may have moved on since the preview, so check the window again.
  const window = planWindow(goal);
  if (window.error) return res.status(400).json({ error: window.error });

  // Bonus: a repeated confirm of the same preview returns the plan already saved.
  if (previewId) {
    const existing = await StudyPlan.findOne({ owner: req.owner, previewId });
    if (existing) return res.status(200).json(existing);
  }

  try {
    const plan = await StudyPlan.create({
      owner: req.owner,
      goalId: goal._id,
      title: `AI Study Plan: ${goal.subject}`.slice(0, 120),
      generatedPlan: generatedPlan.trim(),
      source: "ai",
      previewId,
      tasks: [],
    });
    return res.status(201).json(plan);
  } catch (error) {
    // Two confirms of one preview raced each other; the unique index kept one.
    if (error.code === 11000 && previewId) {
      return res.status(200).json(await StudyPlan.findOne({ owner: req.owner, previewId }));
    }
    throw error;
  }
}
