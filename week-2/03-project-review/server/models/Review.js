import mongoose from "mongoose";

const schema = new mongoose.Schema({
  submissionId: { type: mongoose.Schema.Types.ObjectId, ref: "Submission", required: true, index: true },
  // AI output, never edited after creation
  draftFeedback: { type: String, required: true, maxlength: 20000 },
  // Instructor-approved text, set only by the approve action
  finalFeedback: { type: String, maxlength: 20000 },
  status: { type: String, enum: ["draft", "approved"], default: "draft" },
  approvedAt: { type: Date },
}, { timestamps: true });

export default mongoose.model("Review", schema);
