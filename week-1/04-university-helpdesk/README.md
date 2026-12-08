# 04 · AI University Helpdesk Agent

An agent with one **custom tool** (`get_university_information`) that answers from university records instead of guessing. No Tavily.

## Setup and run

```bash
cd 04-university-helpdesk
npm install
cp .env.example .env   # add your GEMINI_API_KEY
npm start              # http://localhost:3004
npm test
```

## Endpoint

`POST /helpdesk/chat` with `{"prompt": "What happens if my attendance is 70%?"}` (non-blank string, max 1000 chars).

`200 {"response": "..."}` · `400` invalid prompt · `502` model failure or empty answer.

## Tool

| Name | Input (Zod) | Output |
| --- | --- | --- |
| get_university_information | `{ topic: string }` (trimmed, 1 to 50 chars) | `{found: true, topic, information}` or `{found: false, message, availableTopics}` |

- `src/lookup.js` is a plain JS lookup: trims, lowercases, collapses spaces and maps aliases (`exams` to `examination`, `fee` to `fees`).
- The tool logs every real execution: `[tool] get_university_information(topic="fees") -> found`.

## Design choices

- The system prompt lists **topic names only**, never the policy text, so the model has to call the tool. A test checks this.
- Multi-topic questions ("exams and fees") make one tool call per topic.
- Unknown topics (hostel Wi-Fi) return not-found and the agent says the information is unavailable.
- The prompt forbids invented consequences and guarantees: 9.2 CGPA means *eligible to apply*, not guaranteed.

## Testing

`requests.http` has all six acceptance prompts plus a paraphrase and an empty prompt. Automated tests run the real `createAgent` loop with a scripted model, so the real tool runs and its output reaches the final answer.
