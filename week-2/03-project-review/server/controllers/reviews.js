import Rubric from "../models/Rubric.js";
import Submission from "../models/Submission.js";
import Review from "../models/Review.js";
import { findSubmission } from "./submissions.js";
import { isObjectId, validateApproval } from "../services/validation.js";
import { generateText, AiServiceError } from "../services/llm.service.js";
import { REVIEWER_SYSTEM_PROMPT, buildReviewPrompt } from "../prompts/reviewer.prompt.js";

// POST /api/submissions/:id/reviews  -> new draft (never approved automatically)
export async function generateReview(req, res) {
  const submission = await findSubmission(req, res);
  if (!submission) return;
  const rubric = await Rubric.findById(submission.rubricId).lean();
  if (!rubric) return res.status(404).json({ error: "Rubric for this submission not found" });

  let draftFeedback;
  try {
    draftFeedback = await generateText(REVIEWER_SYSTEM_PROMPT, buildReviewPrompt(rubric, submission), "reviewer");
  } catch (error) {
    if (!(error instanceof AiServiceError)) throw error;
    console.error(error.message);
    return res.status(502).json({ error: "AI service failed. No review was created." });
  }

  // Each generation is a new document, so an approved review is never overwritten.
  const review = await Review.create({ submissionId: submission._id, draftFeedback, status: "draft" });
  res.status(201).json(review);
}

// GET /api/submissions/:id/reviews
export async function listReviews(req, res) {
  const submission = await findSubmission(req, res);
  if (!submission) return;
  res.json(await Review.find({ submissionId: submission._id }).sort({ createdAt: -1, _id: -1 }).lean());
}

// PATCH /api/reviews/:id/approve { finalFeedback }
export async function approveReview(req, res) {
  if (!isObjectId(req.params.id)) return res.status(400).json({ error: "Invalid review ID" });
  const errors = validateApproval(req.body);
  if (errors.length) return res.status(400).json({ error: "Invalid approval", details: errors });

  // Conditional update: only a draft can become approved, even if two approvals race.
  const review = await Review.findOneAndUpdate(
    { _id: req.params.id, status: "draft" },
    { $set: { status: "approved", finalFeedback: req.body.finalFeedback.trim(), approvedAt: new Date() } },
    { new: true, runValidators: true },
  );
  if (!review) {
    const exists = await Review.exists({ _id: req.params.id });
    return exists
      ? res.status(409).json({ error: "This review is already approved" })
      : res.status(404).json({ error: "Review not found" });
  }
  await Submission.updateOne({ _id: review.submissionId }, { $set: { status: "reviewed" } });
  res.json(review);
}
