// Runs the same synthetic two-chat scenario through stateless, array and Map memory
// and prints exactly what the model receives at each step.
// Offline by default (a recording model that echoes what it saw). LIVE=1 uses Gemini.
import { createStore } from "../src/memory/index.js";
import { askTutor, describeInput } from "../src/tutorService.js";

const live = process.env.LIVE === "1";
const llm = live
  ? (await import("../src/config.js")).llm
  : { invoke: async (messages) => ({ content: `(reply that saw ${messages.length} messages)` }) };

const script = [
  ["chat-A", "My preferred language is JavaScript."],
  ["chat-B", "My preferred language is Python."],
  ["chat-A", "Which language did I say I prefer?"],
  ["chat-B", "Which language did I say I prefer?"],
];

for (const mode of ["stateless", "array", "map"]) {
  const store = createStore(mode);
  console.log(`\n=== memory: ${mode} ===`);
  for (const [conversationId, prompt] of script) {
    const response = await askTutor({
      store,
      llm,
      conversationId,
      prompt,
      trace: (id, messages) => console.log(`\n[${id}] model input (${messages.length} messages):\n  ${describeInput(messages).join("\n  ")}`),
    });
    console.log(`  -> response: ${response.replace(/\s+/g, " ").slice(0, 120)}`);
  }
}
