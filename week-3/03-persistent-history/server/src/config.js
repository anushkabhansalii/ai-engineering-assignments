import "dotenv/config";
import { ChatGoogle } from "@langchain/google";

if (!process.env.GEMINI_API_KEY) {
  throw new Error("Missing GEMINI_API_KEY. Copy .env.example to .env and add your key.");
}

export const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

// One reusable LangChain model. It is stateless: it only knows the messages we send each call.
export const llm = new ChatGoogle({
  model,
  apiKey: process.env.GEMINI_API_KEY,
  temperature: 0.3,
  maxOutputTokens: 2000,
  maxRetries: 2,
});
