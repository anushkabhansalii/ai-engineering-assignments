# 03 · Persistent AI Conversation History

The tutor from 01 with the Map replaced by MongoDB, plus a small history API and the 02 chat UI extended to reopen saved chats after a refresh (bonus).

## Run

```bash
cd server
cp .env.example .env        # MONGO_URI, GEMINI_API_KEY, GEMINI_MODEL
npm install
npm start                   # http://localhost:8101
npm test                    # real throwaway MongoDB, Gemini call stubbed
node scripts/inspect-db.js  # prints stored conversations, message counts and indexes

cd ../client
npm install
npm run dev                 # http://localhost:5177
```

## Data

| Collection | Fields |
| --- | --- |
| Conversation | `_id` (the conversation ID string), `title` (first prompt, max 100 chars), `createdAt`, `updatedAt` |
| Message | `_id` (ObjectId), `conversationId` (string reference), `role` (user / assistant), `content`, timestamps |

Index: `{ conversationId: 1, createdAt: 1, _id: 1 }`. `conversationId` is a reference by convention only; MongoDB does not enforce it as a foreign key.

## API

| Method | Path | Response |
| --- | --- | --- |
| POST | `/api/tutor/chat` | unchanged: `{ conversationId, response }` |
| GET | `/api/conversations` | `[{ id, title, updatedAt }]`, most recently updated first |
| GET | `/api/conversations/:id/messages` | `{ conversationId, messages: [{ role, content }] }` oldest first, `404` if unknown |
| DELETE | `/api/tutor/conversations/:id` | `204`, removes the conversation and its messages |

Errors: `400` invalid ID or prompt · `404` unknown conversation (history routes) · `502` Gemini error or empty answer (nothing written) · `500` database read or write failure (never a false success).

The two GET routes are plain database reads. They never call the model.

## How history becomes model input

1. `Message.find({ conversationId }).sort({ createdAt: 1, _id: 1 }).select({ role: 1, content: 1, _id: 0 }).lean()` fetches only this conversation, oldest first, as plain objects. `_id` breaks ties when two messages share a timestamp.
2. `tutorService.buildMessages` puts the system prompt first, then those `{ role, content }` objects, then the current prompt once.
3. After a non-empty answer: `Conversation.updateOne({ _id }, { $setOnInsert: { title } }, { upsert: true })` creates the metadata on the first turn and keeps the original title afterwards (timestamps update `updatedAt`). Then `Message.insertMany([user, assistant])`. Both writes are awaited before the `200`.

This is not a transaction. If the message insert fails after the upsert, the client gets `500` and the conversation may exist with fewer messages.

## Limits

IDs partition history but do not prove ownership (no authentication), concurrent turns on one ID are not locked, and the full history is sent on every turn, so context grows without limit. See [../README.md](../README.md).
