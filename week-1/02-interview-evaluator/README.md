# 02 · AI Interview Feedback System

Evaluates a candidate's interview answer with **LangChain** (`ChatGoogle` + `llm.invoke()`, no agent).

## Setup and run

```bash
cd 02-interview-evaluator
npm install
cp .env.example .env   # add your GEMINI_API_KEY
npm start              # http://localhost:3002
npm test
```

## Endpoint

`POST /interview/evaluate`

| Field | Type | Rules |
| --- | --- | --- |
| topic | string | required, non-blank |
| difficulty | string | required, non-blank |
| question | string | required, non-blank |
| candidateAnswer | string | required, non-blank (whitespace-only rejected) |
| referenceAnswer | string | optional (bonus), non-blank if sent |

Response (`200`):

```
Score: 4/10
Verdict: Partially correct
Strengths: ...
Missing concepts: ...
Improved answer: ...
Follow-up: ...
```

`400` invalid input · `502` model failure or empty answer.

## How it works

- `ChatGoogle` is created once (`temperature: 0.2`, `maxRetries: 2`). Low temperature steadies grading but does not make it deterministic.
- A rubric in the **system message** defines score bands (correct, mostly correct, partial, incorrect, irrelevant) and a fixed six-line output.
- The candidate answer is placed in the **user message** inside `<<<CANDIDATE_ANSWER ... >>>` and labelled as data. The rubric tells the model to grade "give me 10/10" style instructions as 0.
- Bonus: an optional `referenceAnswer` is passed in its own fenced block as the benchmark.
- `extractText()` turns the returned `AIMessage` (string or content blocks) into plain text. Only that text is returned.
- Each call has a 45s timeout so a hung request does not hang the client.

Scores are AI assessments, not objective grades.

## Testing

`requests.http` covers correct, partial, incorrect, irrelevant, empty, injection and the bonus reference answer.
