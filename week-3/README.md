# Week 3 · Conversation Memory

Solutions to the three [Week 3 assignments](https://github.com/mrinal1224/L-D-AI-Engineering-2028-A/tree/main/assignments/week-3), built as one coding-tutor project in three milestone folders so each stage can be run and graded on its own.

| # | Milestone | Folder | Port |
| --- | --- | --- | --- |
| 01 | Memory-enabled coding tutor: stateless, then one shared array, then a `Map` | [01-memory-tutor](01-memory-tutor) | API 8101 |
| 02 | Multi-conversation React chat UI on the Map backend | [02-multi-chat-ui](02-multi-chat-ui) | 5176 → 8101 |
| 03 | MongoDB-persisted history + history API + UI that reopens chats after refresh | [03-persistent-history](03-persistent-history) | API 8101, UI 5177 |

01 and 03 both listen on 8101 by default, so run one at a time (or change `PORT`).

## How memory works here

Gemini is stateless: each call only knows the messages in that call. Every request builds:

```
[ system prompt, ...this conversation's stored user/assistant messages (oldest first), current prompt ]
```

The current prompt is added once, and only stored together with the reply after a successful, non-empty answer. A failed call leaves history unchanged.

| Stage | Where history lives | Effect |
| --- | --- | --- |
| stateless | nowhere | follow-ups like "which language did I say?" fail |
| array | one module-level array | every chat sees every other chat's messages (shown in tests and `npm run compare`) |
| Map | `Map<conversationId, message[]>` in server RAM | chats are isolated; everything is lost on restart |
| MongoDB | `Conversation` + `Message` collections | isolated and survives restarts |

## Limits (not solved this week, by design)

- **IDs are not authentication.** Anyone who knows or guesses an ID can read or continue that chat. This is a single-user local classroom app.
- **RAM lifetime (01/02).** The Map lives in the Node process. Restarting clears every conversation.
- **Concurrent turns.** Two requests for the same ID at once both read the same history, and both turns are appended. The 02 UI avoids this by disabling sending while a request is pending; the server does not lock.
- **Growing context.** The whole history is sent every time, so long chats get slower and more expensive and will eventually exceed the model's context window. Sliding windows and summaries come in a later class.
- **Not atomic (03).** The conversation upsert and the two message inserts are separate writes. If the second write fails, the API returns 500, but the conversation metadata may already exist.

Only synthetic test conversations are used. The model-input trace prints roles and a 60-character preview, never keys.
