export async function sendChat(conversationId, prompt) {
  const res = await fetch("/api/tutor/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ conversationId, prompt }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export async function clearServerChat(conversationId) {
  const res = await fetch(`/api/tutor/conversations/${encodeURIComponent(conversationId)}`, { method: "DELETE" });
  if (!res.ok && res.status !== 204) throw new Error(`Could not clear chat (${res.status})`);
}

// Bonus: history routes so chats reopen after a browser refresh.
export async function listConversations() {
  const res = await fetch("/api/conversations");
  if (!res.ok) throw new Error(`Could not load chats (${res.status})`);
  return res.json();
}

export async function loadMessages(conversationId) {
  const res = await fetch(`/api/conversations/${encodeURIComponent(conversationId)}/messages`);
  if (!res.ok) throw new Error(`Could not load messages (${res.status})`);
  return (await res.json()).messages;
}
