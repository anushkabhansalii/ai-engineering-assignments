// Stage 3 (final): a Map keyed by conversation ID. Each ID has its own array of messages.
// Lives in server RAM, so it disappears on restart and grows without limit.
export function createMapStore() {
  const conversations = new Map();
  return {
    name: "map",
    getHistory(id) {
      // Unseen IDs simply have no history yet. Return copies so callers cannot mutate the store.
      return (conversations.get(id) ?? []).map((m) => ({ ...m }));
    },
    saveTurn(id, userText, assistantText) {
      if (!conversations.has(id)) conversations.set(id, []);
      conversations.get(id).push({ role: "user", content: userText }, { role: "assistant", content: assistantText });
    },
    clear(id) {
      conversations.delete(id);
    },
    size() {
      return conversations.size;
    },
  };
}
