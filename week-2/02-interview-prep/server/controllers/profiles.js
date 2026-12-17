import InterviewProfile from "../models/InterviewProfile.js";
import AnswerReview from "../models/AnswerReview.js";
import { isObjectId, validateProfile } from "../services/validation.js";

export async function createProfile(req, res) {
  const errors = validateProfile(req.body);
  if (errors.length) return res.status(400).json({ error: "Invalid profile", details: errors });
  const { role, experienceLevel, topics } = req.body;
  const profile = await InterviewProfile.create({ role: role.trim(), experienceLevel, topics: topics.map((t) => t.trim()) });
  res.status(201).json(profile);
}

export async function listProfiles(req, res) {
  res.json(await InterviewProfile.find().sort({ createdAt: -1 }).lean());
}

export async function listReviews(req, res) {
  if (!isObjectId(req.params.id)) return res.status(400).json({ error: "Invalid profile ID" });
  if (!(await InterviewProfile.exists({ _id: req.params.id }))) return res.status(404).json({ error: "Profile not found" });
  res.json(await AnswerReview.find({ profileId: req.params.id }).sort({ createdAt: -1, _id: -1 }).lean());
}
