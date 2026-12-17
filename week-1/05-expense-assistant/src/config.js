import "dotenv/config";
import { ChatGoogle } from "@langchain/google";

if (!process.env.GEMINI_API_KEY) {
  throw new Error("Missing GEMINI_API_KEY. Copy .env.example to .env and add your key.");
}

export const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

// Created once and reused by every request.
// Low temperature keeps grading steadier, but it does not make it deterministic.
export const llm = new ChatGoogle({
  model,
  apiKey: process.env.GEMINI_API_KEY,
  temperature: 0.2,
  maxOutputTokens: 800,
  maxRetries: 2, // LangChain retries 6 times by default; keep failures fast
});
