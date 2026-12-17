import mongoose from "mongoose";

// _id is the client's conversation ID string (for example a UUID), not an ObjectId.
const schema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    title: { type: String, required: true, maxlength: 100 },
  },
  { timestamps: true },
);

schema.index({ updatedAt: -1 });

export default mongoose.model("Conversation", schema);
