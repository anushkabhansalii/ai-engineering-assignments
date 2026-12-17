import { TUTOR_SYSTEM_PROMPT } from "./prompt.js";

export class ModelError extends Error {}

// Pull plain text out of an AIMessage (string content or content blocks).
export function messageText(message) {
  if (!message) return "";
  if (typeof message.text === "string" && message.text) return message.text;
  const { content } = message;
  if (typeof content === "string") return content;
  if (Array.isArray(content)) return content.map((p) => (typeof p === "string" ? p : p?.text ?? "")).join("");
  return "";
}

// System prompt first, then this conversation's history in order, then the current prompt exactly once.
export function buildMessages(history, prompt) {
  return [{ role: "system", content: TUTOR_SYSTEM_PROMPT }, ...history, { role: "user", content: prompt }];
}

// Short, sanitized view of what the model receives. Used for the stage comparison evidence.
export function describeInput(messages) {
  return messages.map((m) => `${m.role}: ${m.content.replace(/\s+/g, " ").slice(0, 60)}${m.content.length > 60 ? "…" : ""}`);
}

// Works with sync stores (Map) and async stores (MongoDB) alike.
export async function askTutor({ store, llm, conversationId, prompt, trace }) {
  const history = await store.getHistory(conversationId);
  const messages = buildMessages(history, prompt);
  if (trace) trace(conversationId, messages);

  let text;
  try {
    text = messageText(await llm.invoke(messages)).trim();
  } catch (error) {
    throw new ModelError(`Model call failed: ${error.message}`);
  }
  if (!text) throw new ModelError("Model returned an empty response");

  // Only a successful, non-empty turn is stored, so a failure leaves history unchanged.
  await store.saveTurn(conversationId, prompt, text);
  return text;
}
