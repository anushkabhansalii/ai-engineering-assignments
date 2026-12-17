import Conversation from "./models/Conversation.js";
import Message from "./models/Message.js";

// Same interface as the Week 3/01 Map store, but async and persistent.
export function createMongoStore() {
  return {
    name: "mongodb",

    // Only this conversation's messages, oldest first, as plain { role, content } objects.
    async getHistory(conversationId) {
      return Message.find({ conversationId })
        .sort({ createdAt: 1, _id: 1 })
        .select({ role: 1, content: 1, _id: 0 })
        .lean();
    },

    // Called only after a successful model answer.
    // Not atomic: if the message insert fails after the upsert, the conversation exists with fewer messages.
    async saveTurn(conversationId, userText, assistantText) {
      await Conversation.updateOne(
        { _id: conversationId },
        // $setOnInsert keeps the original title; timestamps bump updatedAt on every turn.
        { $setOnInsert: { title: userText.slice(0, 100) } },
        { upsert: true },
      );
      // ObjectIds are generated in array order, so the user message sorts before the reply even with equal timestamps.
      await Message.insertMany([
        { conversationId, role: "user", content: userText },
        { conversationId, role: "assistant", content: assistantText },
      ]);
    },

    async clear(conversationId) {
      await Message.deleteMany({ conversationId });
      await Conversation.deleteOne({ _id: conversationId });
    },
  };
}
