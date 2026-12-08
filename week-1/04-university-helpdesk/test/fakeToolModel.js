import { BaseChatModel } from "@langchain/core/language_models/chat_models";
import { AIMessage } from "@langchain/core/messages";

// A scripted chat model for offline tests. Each turn returns the next scripted
// step. A step is either { toolCalls: [{name, args}] } or { text } or a function
// (messages) => step, so a step can read real tool results from the agent loop.
// It runs through the real createAgent loop, so real tools really execute.
export class FakeToolModel extends BaseChatModel {
  constructor(steps) {
    super({});
    this.steps = steps;
    this.turn = 0;
    this.seen = [];
    this.boundTools = [];
  }
  _llmType() {
    return "fake-tool-model";
  }
  bindTools(tools) {
    this.boundTools = tools.map((t) => t.name);
    return this;
  }
  async _generate(messages) {
    this.seen.push(messages);
    let step = this.steps[this.turn++] ?? { text: "" };
    if (typeof step === "function") step = step(messages);
    if (step.throw) throw new Error(step.throw);
    const message = step.toolCalls
      ? new AIMessage({
          content: "",
          tool_calls: step.toolCalls.map((c, i) => ({ id: `call_${this.turn}_${i}`, name: c.name, args: c.args, type: "tool_call" })),
        })
      : new AIMessage(step.text);
    return { generations: [{ message, text: typeof message.content === "string" ? message.content : "" }] };
  }
}

// Content of every tool result the model has seen so far.
export function toolResults(messages) {
  return messages.filter((m) => (m._getType?.() ?? m.type) === "tool").map((m) => JSON.parse(m.content));
}
