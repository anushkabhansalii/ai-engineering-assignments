# 01 · Personalized AI Study Plan Generator (StudyPilot extension)

Extends the course's StudyPilot app (`level3/study-pilot-ai`) so a student can **preview** an AI study plan, **edit** it, and **save** it only when satisfied. A plan can be regenerated any number of times without creating records.

Stack: React + Vite, Express 5, Mongoose/MongoDB, Gemini through LangChain (`@langchain/google`).

## What changed from the base StudyPilot

| Area | Change |
| --- | --- |
| `server/controllers/planDrafts.js` | New `previewPlan` and `confirmPlan` controllers |
| `server/services/planWindow.service.js` | Deterministic inclusive UTC day count, 30-day limit and hours budget |
| `server/services/planner.service.js` | Generation only, no database writes; receives the calculated budget |
| `server/prompts/GoalPrompt.js` | Goal data fenced as data; exact day count and per-day/total hour limits |
| `server/routes/plans.js` | `POST /api/plans/preview` and `POST /api/plans/confirm` replace the old generate-and-save route |
| `server/models/StudyPlan.js` | Optional `previewId` with a unique per-owner index (bonus: duplicate-confirm protection) |
| `server/app.js` / `index.js` | App factory split from startup so the real app runs in tests |
| `server/services/llm.service.js` | Model name read from `GEMINI_MODEL` |
| `client/src/pages/AiPlanPreview.jsx` | Preview, regenerate, edit, discard and save controls on the Plans page |
| `server/scripts/seed.js` | Seeds the React goal from the brief |

## Run locally

```bash
# MongoDB running locally (or use an Atlas URI)
cd server
cp .env.example .env      # set MONGO_URI, GEMINI_API_KEY, JWT_SECRET (32+ random bytes)
npm install
npm run seed              # student@example.com / classroom-demo + React goal due in 4 days
npm run dev               # http://localhost:8001

cd ../client
npm install
npm run dev               # http://localhost:5173, sign in with the seeded account
```

Tests: `cd server && npm test`. They start a real throwaway MongoDB (`mongodb-memory-server`, or set `TEST_MONGO_URI`) and stub only the Gemini network call.

All `/api` routes need the signed-in cookie. Writes also need the header `X-StudyPilot: 1` (StudyPilot's CSRF guard).

## API

### `POST /api/plans/preview`

```json
{ "goalId": "<goal _id>" }
```

`200`:

```json
{
  "goalId": "…",
  "days": 5,
  "availableHours": 7.5,
  "goalVersion": "2026-12-17T10:00:00.000Z",
  "previewId": "6f1c…",
  "generatedPlan": "Day 1: …"
}
```

Never writes to MongoDB. `goalVersion` is the goal's `updatedAt`.

### `POST /api/plans/confirm`

```json
{ "goalId": "…", "goalVersion": "<from preview>", "generatedPlan": "<approved, possibly edited text>", "previewId": "<optional, from preview>" }
```

`201`: the saved `StudyPlan` with `source: "ai"`. Saving does not call Gemini again. The saved text is the student-approved draft, which may include their edits.

Repeating a confirm with the same `previewId` returns the plan that was already saved (`200`) instead of creating a duplicate.

### Status codes

| Code | When |
| --- | --- |
| 400 | Malformed JSON, bad goal ID, deadline passed, more than 30 days, blank plan, plan over 50,000 characters, missing or invalid `goalVersion`, invalid `previewId` |
| 404 | Goal does not exist or belongs to another account |
| 409 | Goal was edited after the preview (`updatedAt` differs from `goalVersion`) |
| 502 | Gemini error or empty answer (nothing saved) |
| 500 | Database error |

## What the model does vs what the code enforces

| Responsibility | Where |
| --- | --- |
| Day count (today and deadline both included, UTC), past-deadline and 30-day limits | JavaScript (`planWindow.service.js`), checked on preview and again on confirm |
| Hours per day, deadline, topics, proficiency | Read from MongoDB; anything the client sends for these is ignored |
| Total hour budget | Calculated in JavaScript and passed to the prompt |
| Stale preview detection | Compares `goalVersion` with the goal's current `updatedAt` |
| Not saving on preview / regenerate | Preview controller has no write path |
| Writing the day-wise schedule, practice and revision | Gemini |

A prompt instruction alone cannot enforce any of the hard rules above: the model can miscount days or exceed hours, so the application validates before calling it and never trusts its arithmetic. Students should still check the time allocations in the preview before saving.

## Original StudyPilot features

Accounts (bcrypt + revocable JWT cookie sessions), goals, manual plans with tasks, and the plan-aware chat assistant are unchanged. See the course repository for details.
