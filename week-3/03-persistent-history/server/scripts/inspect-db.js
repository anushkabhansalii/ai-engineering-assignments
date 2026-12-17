// Prints synthetic conversation/message records for evidence. Usage: node scripts/inspect-db.js
import "dotenv/config";
import mongoose from "mongoose";
import Conversation from "../src/models/Conversation.js";
import Message from "../src/models/Message.js";

await mongoose.connect(process.env.MONGO_URI);
for (const c of await Conversation.find().sort({ updatedAt: -1 }).lean()) {
  const count = await Message.countDocuments({ conversationId: c._id });
  console.log(`${c._id}  "${c.title}"  messages=${count}  updatedAt=${c.updatedAt.toISOString()}`);
}
console.log("Message indexes:", (await Message.collection.indexes()).map((i) => JSON.stringify(i.key)).join(" "));
await mongoose.disconnect();
