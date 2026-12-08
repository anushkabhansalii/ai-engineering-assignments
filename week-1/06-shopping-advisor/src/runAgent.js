import { extractText } from "./extractText.js";

// Invokes the agent, prints the trace to the terminal (never to the client),
// and returns the final AI answer text plus the messages for server-side checks.
const TIMEOUT_MS = Number(process.env.AGENT_TIMEOUT_MS) || 90000;

export async function runAgent(agent, prompt, config = {}) {
  // Abort the whole agent run (model + tools) if it takes too long.
  const result = await agent.invoke(
    { messages: [{ role: "user", content: prompt }] },
    { recursionLimit: 15, signal: AbortSignal.timeout(TIMEOUT_MS), ...config },
  );
  const messages = result?.messages ?? [];
  const typeOf = (m) => m._getType?.() ?? m.type;

  for (const msg of messages) {
    if (typeOf(msg) === "ai" && msg.tool_calls?.length) {
      for (const call of msg.tool_calls) console.log(`[agent] model requested ${call.name}(${JSON.stringify(call.args)})`);
    } else if (typeOf(msg) === "tool") {
      console.log(`[agent] tool ${msg.name} returned ${String(msg.content).slice(0, 200)}`);
    }
  }

  const finalMessage = [...messages].reverse().find((m) => typeOf(m) === "ai" && !(m.tool_calls?.length));
  const toolsUsed = messages.filter((m) => typeOf(m) === "tool").map((m) => m.name);
  return { text: extractText(finalMessage), toolsUsed, messages };
}
