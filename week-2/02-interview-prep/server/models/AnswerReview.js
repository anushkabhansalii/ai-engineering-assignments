import mongoose from "mongoose";

export const RUBRICS = ["conceptual", "coding"];

const schema = new mongoose.Schema({
  profileId: { type: mongoose.Schema.Types.ObjectId, ref: "InterviewProfile", required: true },
  rubric: { type: String, enum: RUBRICS, default: "conceptual" },
  question: { type: String, required: true, maxlength: 1000 },
  answer: { type: String, required: true, maxlength: 5000 },
  feedback: { type: String, required: true, maxlength: 20000 },
}, { timestamps: true });

// History is always read per profile, newest first.
schema.index({ profileId: 1, createdAt: -1 });

export default mongoose.model("AnswerReview", schema);
