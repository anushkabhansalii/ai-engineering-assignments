# 02 · Multi-Conversation AI Chat UI

React + Vite chat client for the Week 3/01 tutor. Create several chats, switch between them, and each one keeps its own conversation ID and transcript.

## Run

```bash
# Terminal 1: the Map-backed tutor
cd ../01-memory-tutor && npm start          # :8101

# Terminal 2
npm install
npm run dev                                 # http://localhost:5176 (proxies /api to :8101)
```

## Behaviour

- `crypto.randomUUID()` runs in a lazy `useState` initializer for the first chat and in the **New Chat** handler. Never per request, so every message in a chat sends the same ID.
- State: `order` (list of IDs), `chats` (record keyed by ID: `{ id, title, messages }`), `activeId`, `pending`, per-chat `errors`. The visible transcript is derived from `activeId`.
- The title is the chat's first prompt (40 characters). No LLM call is used for titles.
- Before awaiting the request, the originating ID is captured; the reply is appended to that chat with an immutable update, even if the user somehow switched.
- While a request is pending, **Send**, **New Chat**, chat switching and delete are disabled.
- A failed request (for example `502`) shows "Not sent: …" in that chat and keeps the prompt in the box. Nothing is added to the transcript.
- Bonus: **Delete chat** calls `DELETE /api/tutor/conversations/:id` to clear the server's Map entry for that ID, then removes it locally.
- No MongoDB or browser storage. Refreshing the page loses the chat list (the server may still hold the Map entries until it restarts).

## UI state vs server RAM vs model input

| Layer | Holds |
| --- | --- |
| React state | The list of chats and what is displayed. Gone on refresh. |
| Server `Map` | The messages for each ID. Gone on server restart. |
| Model input | Only what the server sends for one call: system prompt, that ID's history, current prompt. |

Showing a transcript in the browser does not give the model memory; the server's Map does.
