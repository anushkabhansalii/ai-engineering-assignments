# 01 · Memory-Enabled Coding Tutor

An Express + LangChain (Gemini) tutor that shows why the application, not the model, has to manage conversation history. One codebase runs all three stages through `MEMORY_MODE`.

## Run

```bash
npm install
cp .env.example .env        # GEMINI_API_KEY, GEMINI_MODEL
npm start                   # Map memory (final), http://localhost:8101
npm run start:stateless     # stage 1
npm run start:array         # stage 2, shared array
npm test                    # 15 offline tests, no key needed
npm run compare             # prints the model input at every step of every stage
LIVE=1 npm run compare      # same, with real Gemini answers
```

With `TRACE_MODEL_INPUT=1` the server logs the roles and a short preview of every message it sends to Gemini.

## API

`POST /api/tutor/chat`

```json
{ "conversationId": "chat-1", "prompt": "I am a beginner learning closures. Explain with a small example." }
```

`200 { "conversationId": "chat-1", "response": "..." }`

`DELETE /api/tutor/conversations/:id` → `204`. Clears only that conversation; reusing the ID starts empty.

Errors: `400` invalid ID (must be 1-100 letters, digits, `-` or `_`), blank prompt, prompt over 4000 characters or malformed JSON · `502` Gemini error or empty answer (history unchanged).

## Code map

| File | Role |
| --- | --- |
| `src/memory/statelessStore.js` | Stage 1: always returns no history |
| `src/memory/arrayStore.js` | Stage 2: one shared array, ignores the ID (demonstrates the leak) |
| `src/memory/mapStore.js` | Stage 3: `Map` keyed by conversation ID, returns copies |
| `src/tutorService.js` | Builds `[system, ...history, prompt]`, calls the model, stores the turn only after success |
| `src/app.js` | Validation, routes, status codes. Store and model are injected |
| `scripts/compare-stages.js` | Side-by-side evidence of what the model sees in each stage |

## Why this matters

- **Stateless:** "Which language do I prefer?" arrives with no history, so the model cannot know.
- **Array:** chat B's request contains chat A's messages. Clearing B also wipes A.
- **Map:** A recalls JavaScript and B recalls Python; clearing A leaves B intact.

See [../README.md](../README.md) for the limits: IDs are not authentication, RAM is lost on restart, concurrent turns are not locked, and history grows without bound.
