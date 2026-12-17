import { useState } from "react";

const newChat = () => ({ id: crypto.randomUUID(), title: "New chat", messages: [] });

// Chat records keyed by ID plus the order they were created. Page-lifetime only (no browser storage).
export function useChats() {
  // Lazy initializer: the first chat ID is created once, not on every render or request.
  const [state, setState] = useState(() => {
    const first = newChat();
    return { order: [first.id], chats: { [first.id]: first }, activeId: first.id };
  });

  function createChat() {
    const chat = newChat();
    setState((s) => ({ order: [chat.id, ...s.order], chats: { ...s.chats, [chat.id]: chat }, activeId: chat.id }));
  }

  function selectChat(id) {
    setState((s) => (s.chats[id] ? { ...s, activeId: id } : s));
  }

  // Appends a successful turn to the chat that sent it (not whichever chat is open now).
  function addTurn(id, prompt, response) {
    setState((s) => {
      const chat = s.chats[id];
      if (!chat) return s; // deleted while the request was pending
      const title = chat.messages.length ? chat.title : prompt.slice(0, 40);
      const messages = [...chat.messages, { role: "user", content: prompt }, { role: "assistant", content: response }];
      return { ...s, chats: { ...s.chats, [id]: { ...chat, title, messages } } };
    });
  }

  function removeChat(id) {
    setState((s) => {
      const chats = { ...s.chats };
      delete chats[id];
      let order = s.order.filter((x) => x !== id);
      if (!order.length) {
        const fresh = newChat();
        chats[fresh.id] = fresh;
        order = [fresh.id];
      }
      return { order, chats, activeId: s.activeId === id ? order[0] : s.activeId };
    });
  }

  return { ...state, active: state.chats[state.activeId], createChat, selectChat, addTurn, removeChat };
}
