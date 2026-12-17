import "dotenv/config";
import { GoogleGenAI } from "@google/genai";

// Check the key exists without ever printing it.
if (!process.env.GEMINI_API_KEY) {
  throw new Error("Missing GEMINI_API_KEY. Copy .env.example to .env and add your key.");
}

export const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

// One reusable client for the whole app, created once at startup.
export const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { timeout: 20000 },
});
