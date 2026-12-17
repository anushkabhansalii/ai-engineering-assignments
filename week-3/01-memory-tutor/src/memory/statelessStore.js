// Stage 1: no memory. The model only ever sees the system prompt and the current question.
export function createStatelessStore() {
  return {
    name: "stateless",
    getHistory() {
      return [];
    },
    saveTurn() {},
    clear() {},
  };
}
