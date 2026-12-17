# Week 2 · AI Engineering Assignments

Solutions to the three [Week 2 assignments](https://github.com/mrinal1224/L-D-AI-Engineering-2028-A/tree/main/assignments/week-2): MERN apps with Gemini through LangChain and MongoDB persistence.

| # | Assignment | Folder | API port | Client port |
| --- | --- | --- | --- | --- |
| 01 | Personalized AI Study Plan Generator (StudyPilot extension) | [01-study-plan](01-study-plan) | 8001 | 5173 |
| 02 | AI Interview Preparation Workspace | [02-interview-prep](02-interview-prep) | 8002 | 5174 |
| 03 | AI Project Submission Review Dashboard | [03-project-review](03-project-review) | 8003 | 5175 |

Bonuses done: duplicate-confirm protection (01), conceptual/coding rubric selector (02), comparison drafts that never overwrite an approved review (03).

## Shared structure

Each app has `server/` and `client/`:

- `server/config` (MongoDB connection) · `models` (Mongoose) · `prompts` (system prompts and prompt builders) · `services` (LangChain client, validation) · `controllers` · `routes` · `app.js` (Express app factory) · `index.js` (connect + listen) · `scripts/seed.js` (synthetic data) · `test/`
- `client/` is React + Vite; the dev server proxies `/api` to the matching API port.

## Conventions

- Validate deterministic rules first. Invalid input returns `400` and the model is never called.
- Real database records are the prompt context. Client-sent copies of stored fields are ignored.
- `502` for Gemini errors or empty answers, and nothing is saved. `500` for database errors.
- User-supplied text is fenced in tags and labelled as data in every prompt.
- Keys live in `server/.env` (git-ignored). Each server has a `.env.example`.

## Tests

`npm test` in each `server/` folder runs the real Express app against a real throwaway MongoDB (`mongodb-memory-server`, or `TEST_MONGO_URI` if set). Only the Gemini network call is stubbed with `t.mock.method(llm, "invoke")`, the same technique the course's StudyPilot tests use. Live results with Gemini are recorded in [TEST_REPORT.md](../TEST_REPORT.md).
