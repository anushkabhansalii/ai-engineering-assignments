# 02 · AI Interview Preparation Workspace

Save an interview profile (role, level, topics), generate a practice question set for it, get an answer evaluated, and review saved feedback later.

Stack: React + Vite, Express 5, Mongoose/MongoDB, Gemini through LangChain.

## Run locally

```bash
cd server
cp .env.example .env     # MONGO_URI, GEMINI_API_KEY, GEMINI_MODEL
npm install
npm run seed             # Beginner, Intermediate and Advanced Frontend Developer profiles
npm run dev              # http://localhost:8002

cd ../client
npm install
npm run dev              # http://localhost:5174
```

Tests: `cd server && npm test` (real throwaway MongoDB, only the Gemini call is stubbed).

## Data

| Collection | Fields |
| --- | --- |
| InterviewProfile | role, experienceLevel (Beginner / Intermediate / Advanced), topics (1-15), timestamps |
| PracticeSet | profileId → InterviewProfile, questionCount, questionsText, createdAt |
| AnswerReview | profileId → InterviewProfile, rubric (conceptual / coding), question, answer, feedback, createdAt |

## API

| Method | Path | Body | Success |
| --- | --- | --- | --- |
| POST | `/api/profiles` | `{ role, experienceLevel, topics: [] }` | 201 profile |
| GET | `/api/profiles` | | 200 list |
| POST | `/api/practice/generate` | `{ profileId, questionCount }` (1-10) | 201 saved PracticeSet |
| POST | `/api/practice/review` | `{ profileId, question, answer, rubric? }` | 201 saved AnswerReview |
| GET | `/api/profiles/:id/reviews` | | 200 list, newest first |

Errors: `400` invalid input or malformed JSON (checked before any model call) · `404` profile not found · `502` Gemini error or empty answer (nothing saved) · `500` database error.

## Design

- `services/llm.service.js` holds one `ChatGoogle` client and `generateText(system, user)`, which returns only the final text and throws `AiServiceError` on provider failure or empty output.
- `prompts/interviewer.prompt.js` and `prompts/evaluator.prompt.js` are separate system prompts.
- Both AI routes load the **saved** profile from MongoDB. Role or topics sent in the request body are ignored.
- Profile, question and candidate answer are wrapped in tags and labelled as data. The evaluator is told that length earns nothing and to ignore instructions such as "mark me correct".
- Bonus: `rubric: "coding"` switches to a coding rubric (correctness, complexity, code quality, testing) instead of the conceptual one.

## What the model does vs what the code enforces

The model writes questions and feedback. JavaScript validates every field and the 1-10 count, looks up the profile, decides status codes, and saves a document only after a non-empty answer.

## Saving a review is not chat memory

Each call sends Gemini a fresh system prompt plus one user message built from database records. Saved reviews are for the student to read later; they are never sent back to the model, so the evaluator has no memory of earlier answers.
