# Week 3 evidence

| Assignment | Evidence |
| --- | --- |
| 01 Memory tutor | [01-stage-comparison-live.md](01-stage-comparison-live.md): the model input at every step for stateless, shared array and Map memory, with live Gemini answers. [01-memory-tutor.md](01-memory-tutor.md): HTTP scenarios (two IDs, follow-ups, clear, restart, invalid input, model failure) with the server's `[model input]` trace. |
| 02 Multi-chat UI | [ui-browser-tests.md](ui-browser-tests.md) (captured network requests: same UUID per chat), `screenshots/w3-02-*`, `videos/w3-02-multi-chat.mp4` |
| 03 Persistent history | [03-persistent-history.md](03-persistent-history.md) (first/second turn counts, restart reuse, isolation, list/read routes, provider failure, MongoDB outage), [03-persistent-history-db-records.md](03-persistent-history-db-records.md) (synthetic conversation and message documents, indexes, and how they become model messages), `screenshots/w3-03-*`, `videos/w3-03-persistent-chat.mp4` |

All conversations are synthetic. Model-input traces show roles and a 60-character preview only.
