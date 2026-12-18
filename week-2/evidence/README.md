# Week 2 evidence

Recorded against the real running servers with live Gemini and a local MongoDB. Keys were supplied through environment variables and appear nowhere.

| Assignment | Live API record | MongoDB records | Screenshots | Video |
| --- | --- | --- | --- | --- |
| 01 Study Plan (StudyPilot) | [01-study-plan.md](01-study-plan.md) | [01-study-plan-db-records.md](01-study-plan-db-records.md) | `screenshots/w2-01-*` | `videos/w2-01-study-plan.mp4` |
| 02 Interview Prep | [02-interview-prep.md](02-interview-prep.md) | [02-interview-prep-db-records.md](02-interview-prep-db-records.md) | `screenshots/w2-02-*` | `videos/w2-02-interview-prep.mp4` |
| 03 Project Review | [03-project-review.md](03-project-review.md) | [03-project-review-db-records.md](03-project-review-db-records.md) | `screenshots/w2-03-*` | `videos/w2-03-project-review.mp4` |

- **Model invocation:** every Gemini call logs one `[ai] <prompt>: model=… outputChars=… ms=…` line (sizes and timing only, never content). These lines appear in the "Server log" blocks of the live API records.
- **Persistence:** each live record includes direct MongoDB counts after the key steps (`// check:` lines), and the records files show the actual documents. User and session documents are omitted because they hold password hashes.
- **Browser tests:** [ui-browser-tests.md](ui-browser-tests.md).
