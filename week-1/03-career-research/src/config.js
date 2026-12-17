import "dotenv/config";
import { ChatGoogle } from "@langchain/google";
import { TavilySearch } from "@langchain/tavily";

for (const key of ["GEMINI_API_KEY", "TAVILY_API_KEY"]) {
  if (!process.env[key]) throw new Error(`Missing ${key}. Copy .env.example to .env and add your keys.`);
}

export const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

export const llm = new ChatGoogle({
  model,
  apiKey: process.env.GEMINI_API_KEY,
  temperature: 0.3,
  maxOutputTokens: 2500,
  maxRetries: 2, // LangChain retries 6 times by default; keep failures fast
});

// Created once. These options shape the search, they do not make results true.
export const searchTool = createSearchTool();

export function createSearchTool(extra = {}) {
  return new TavilySearch({
    maxResults: 5,
    topic: "general",
    searchDepth: "basic",
    tavilyApiKey: process.env.TAVILY_API_KEY,
    ...extra,
  });
}
