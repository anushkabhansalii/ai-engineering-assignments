import mongoose from "mongoose";
import { llm, model } from "./config.js";
import { createApp } from "./app.js";
import { createMongoStore } from "./mongoStore.js";
import { describeInput } from "./tutorService.js";
import Message from "./models/Message.js";

if (!process.env.MONGO_URI) throw new Error("Set MONGO_URI in .env");
// Fail fast instead of queueing queries for 10 s when MongoDB is down.
mongoose.set("bufferCommands", false);
await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 });
await Message.init();
console.log("MongoDB connected:", mongoose.connection.name);

const store = createMongoStore();
const trace =
  process.env.TRACE_MODEL_INPUT === "1"
    ? (id, messages) => console.log(`[model input] memory=${store.name} id=${id}\n  ${describeInput(messages).join("\n  ")}`)
    : undefined;

const port = process.env.PORT || 8101;
createApp({ store, llm, trace }).listen(port, () => console.log(`Persistent tutor on http://localhost:${port} (model: ${model})`));
