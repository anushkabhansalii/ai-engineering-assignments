import mongoose from "mongoose";

export const EXPERIENCE_LEVELS = ["Beginner", "Intermediate", "Advanced"];

const schema = new mongoose.Schema({
  role: { type: String, required: true, trim: true, maxlength: 100 },
  experienceLevel: { type: String, required: true, enum: EXPERIENCE_LEVELS },
  topics: {
    type: [{ type: String, trim: true, maxlength: 60 }],
    validate: { validator: (v) => v.length > 0 && v.length <= 15 && v.every((t) => t.length > 0), message: "topics must have 1-15 non-empty entries" },
  },
}, { timestamps: true });

export default mongoose.model("InterviewProfile", schema);
