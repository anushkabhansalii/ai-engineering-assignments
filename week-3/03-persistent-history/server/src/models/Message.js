import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    // A plain string reference to Conversation._id. MongoDB does not enforce it as a foreign key.
    conversationId: { type: String, required: true },
    role: { type: String, enum: ["user", "assistant"], required: true },
    content: { type: String, required: true },
  },
  { timestamps: true },
);

// Matches the history query: filter by conversation, sort by time, _id breaks ties.
schema.index({ conversationId: 1, createdAt: 1, _id: 1 });

export default mongoose.model("Message", schema);
