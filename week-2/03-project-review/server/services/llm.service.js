import "dotenv/config";
import { ChatGoogle } from "@langchain/google";

if (!process.env.GEMINI_API_KEY) {
  throw new Error("Missing GEMINI_API_KEY in .env");
}

export const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

// One reusable LangChain chat model for the whole app.
export const llm = new ChatGoogle({
  model,
  apiKey: process.env.GEMINI_API_KEY,
  temperature: 0.2,
  maxOutputTokens: 3000,
  maxRetries: 2,
});

// Pulls plain text out of an AIMessage (string content or content blocks).
export function messageText(message) {
  if (!message) return "";
  if (typeof message.text === "string" && message.text) return message.text;
  const { content } = message;
  if (typeof content === "string") return content;
  if (Array.isArray(content)) return content.map((part) => (typeof part === "string" ? part : part?.text ?? "")).join("");
  return "";
}

export class AiServiceError extends Error {}

// Every AI feature goes through here: system prompt + one user message, final text only.
// label names the prompt in the log, e.g. "interviewer". Only sizes and timing are logged, never content.
export async function generateText(systemPrompt, userPrompt, label = "ai") {
  const started = Date.now();
  let result;
  try {
    result = await llm.invoke([
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ]);
  } catch (error) {
    throw new AiServiceError(`Gemini call failed: ${error.message}`);
  }
  const text = messageText(result).trim();
  console.log(`[ai] ${label}: model=${model} inputChars=${userPrompt.length} outputChars=${text.length} ms=${Date.now() - started}`);
  if (!text) throw new AiServiceError("Gemini returned an empty response");
  return text;
}
