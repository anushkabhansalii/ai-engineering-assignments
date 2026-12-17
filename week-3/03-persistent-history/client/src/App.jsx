import React, { useEffect, useState } from "react";
import { sendChat, clearServerChat, listConversations, loadMessages } from "./api.js";
import { useChats } from "./useChats.js";

export default function App() {
  const { order, chats, activeId, active, createChat, selectChat, addTurn, removeChat, addSavedChats, setMessages } = useChats();
  const [prompt, setPrompt] = useState("");
  const [pending, setPending] = useState(null); // { id, prompt } while a request is in flight
  const [errors, setErrors] = useState({}); // error text per chat ID

  const [historyError, setHistoryError] = useState("");

  // On page load, list saved conversations so they can be reopened after a refresh.
  useEffect(() => {
    listConversations().then(addSavedChats).catch((err) => setHistoryError(err.message));
  }, []);

  // Opening a saved chat for the first time fetches its stored transcript.
  useEffect(() => {
    if (!active || active.loaded !== false) return;
    loadMessages(active.id)
      .then((messages) => setMessages(active.id, messages))
      .catch((err) => setErrors((x) => ({ ...x, [active.id]: err.message })));
  }, [activeId, active?.loaded]);

  async function submit(e) {
    e.preventDefault();
    const text = prompt.trim();
    if (!text || pending) return;
    // Capture the originating chat before awaiting, so the reply lands in the right transcript.
    const originId = activeId;
    setPending({ id: originId, prompt: text });
    setErrors((x) => ({ ...x, [originId]: "" }));
    try {
      const data = await sendChat(originId, text);
      addTurn(originId, text, data.response);
      setPrompt("");
    } catch (err) {
      // Nothing is added to the transcript on failure; the prompt stays in the box to retry.
      setErrors((x) => ({ ...x, [originId]: err.message }));
    } finally {
      setPending(null);
    }
  }

  async function deleteChat(id) {
    try {
      await clearServerChat(id); // clears server RAM history for this ID too
    } catch (err) {
      setErrors((x) => ({ ...x, [id]: err.message }));
      return;
    }
    removeChat(id);
  }

  const busy = !!pending;
  return (
    <div className="app">
      <aside>
        <button onClick={createChat} disabled={busy}>+ New Chat</button>
        <ul>
          {order.map((id) => (
            <li key={id}>
              <button aria-pressed={id === activeId} disabled={busy} onClick={() => selectChat(id)} title={id}>
                {chats[id].title}
              </button>
            </li>
          ))}
        </ul>
        {historyError && <p className="error">{historyError}</p>}
        <p className="note">Chats are saved in MongoDB and reopen after a refresh. IDs are not accounts: anyone using this local server sees every chat.</p>
      </aside>
      <main>
        <header>
          <strong>{active.title}</strong>
          <code>{active.id}</code>
          <button className="secondary" disabled={busy} onClick={() => deleteChat(active.id)}>Delete chat</button>
        </header>
        <section className="messages" aria-live="polite">
          {!active.messages.length && !pending && <p className="note">Ask the tutor a coding question to start this chat.</p>}
          {active.messages.map((m, i) => (
            <div key={i} className={`bubble ${m.role}`}>
              <small>{m.role === "user" ? "You" : "Tutor"}</small>
              <p>{m.content}</p>
            </div>
          ))}
          {pending?.id === activeId && (
            <div className="bubble user pending">
              <small>You · sending…</small>
              <p>{pending.prompt}</p>
            </div>
          )}
          {errors[activeId] && <p role="alert" className="error">Not sent: {errors[activeId]}</p>}
        </section>
        <form onSubmit={submit}>
          <textarea
            value={prompt}
            maxLength={4000}
            placeholder="Ask a coding question…"
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) submit(e);
            }}
          />
          <button disabled={busy || !prompt.trim()}>{busy ? "Waiting…" : "Send"}</button>
        </form>
      </main>
    </div>
  );
}
