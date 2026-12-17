// Stage 2 (intermediate exercise): ONE module-level array shared by every conversation.
// The conversation ID is ignored, so chat B sees chat A's messages. Kept only to demonstrate that risk.
export function createArrayStore() {
  const history = [];
  return {
    name: "array",
    getHistory() {
      return history.map((m) => ({ ...m }));
    },
    saveTurn(id, userText, assistantText) {
      history.push({ role: "user", content: userText }, { role: "assistant", content: assistantText });
    },
    clear() {
      history.length = 0; // clearing one chat wipes everyone's history
    },
  };
}
