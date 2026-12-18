import InterviewProfile from "../models/InterviewProfile.js";
import PracticeSet from "../models/PracticeSet.js";
import AnswerReview from "../models/AnswerReview.js";
import { validateGenerate, validateReview } from "../services/validation.js";
import { generateText, AiServiceError } from "../services/llm.service.js";
import { INTERVIEWER_SYSTEM_PROMPT, buildQuestionPrompt } from "../prompts/interviewer.prompt.js";
import { EVALUATOR_SYSTEM_PROMPT, buildReviewPrompt } from "../prompts/evaluator.prompt.js";

// Runs the AI step and turns provider problems into 502. Database errors still go to the 500 handler.
async function callModel(res, system, user, label) {
  try {
    return await generateText(system, user, label);
  } catch (error) {
    if (!(error instanceof AiServiceError)) throw error;
    console.error(error.message);
    res.status(502).json({ error: "AI service failed. Nothing was saved. Try again." });
    return null;
  }
}

// POST /api/practice/generate { profileId, questionCount }
export async function generatePractice(req, res) {
  const errors = validateGenerate(req.body);
  if (errors.length) return res.status(400).json({ error: "Invalid request", details: errors });

  // Always use the saved profile, never role or topics from the request.
  const profile = await InterviewProfile.findById(req.body.profileId).lean();
  if (!profile) return res.status(404).json({ error: "Profile not found" });

  const questionsText = await callModel(res, INTERVIEWER_SYSTEM_PROMPT, buildQuestionPrompt(profile, req.body.questionCount), "interviewer");
  if (questionsText === null) return;

  const set = await PracticeSet.create({ profileId: profile._id, questionCount: req.body.questionCount, questionsText });
  res.status(201).json(set);
}

// POST /api/practice/review { profileId, question, answer, rubric? }
export async function reviewAnswer(req, res) {
  const errors = validateReview(req.body);
  if (errors.length) return res.status(400).json({ error: "Invalid request", details: errors });

  const profile = await InterviewProfile.findById(req.body.profileId).lean();
  if (!profile) return res.status(404).json({ error: "Profile not found" });

  const input = { question: req.body.question.trim(), answer: req.body.answer.trim(), rubric: req.body.rubric ?? "conceptual" };
  const feedback = await callModel(res, EVALUATOR_SYSTEM_PROMPT, buildReviewPrompt(profile, input), "evaluator");
  if (feedback === null) return;

  const review = await AnswerReview.create({ profileId: profile._id, ...input, feedback });
  res.status(201).json(review);
}
