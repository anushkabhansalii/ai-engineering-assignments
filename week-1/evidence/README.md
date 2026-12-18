# Week 1 evidence

Everything here was recorded against the real running servers with live Gemini (and live Tavily for 03 and 06). API keys were supplied through environment variables and appear nowhere.

- `screenshots/<assignment>/`: one image per tested request. Each shows the request, the live HTTP response, and the server's terminal output during that request. For the agents (03-06), the terminal pane shows the actual tool executions (`[tool]` and `[agent]` lines).
- `screenshots/failure-paths/`: invalid Tavily key (search failure disclosed), invalid Gemini key (`502`) for a plain app and an agent, malformed JSON (`400`).
- `<assignment>.md`: the same scenarios as full text records (request, response, server log).
- `*-model-failure.md`, `03-career-research-search-failure.md`, `02-interview-evaluator-upstream-overload.md`: failure-path text records, including two real Gemini overloads.
- `link-verification.md`: sample URLs returned by the 03 and 06 agents, opened and checked against the claims.

| Assignment | Requests screenshotted | Folder |
| --- | ---: | --- |
| 01 AI Customer Support Assistant | 12 | [screenshots/01-customer-support](screenshots/01-customer-support) |
| 02 AI Interview Feedback System | 7 | [screenshots/02-interview-evaluator](screenshots/02-interview-evaluator) |
| 03 AI Career Research Assistant (Tavily) | 7 | [screenshots/03-career-research](screenshots/03-career-research) |
| 04 AI University Helpdesk Agent | 8 | [screenshots/04-university-helpdesk](screenshots/04-university-helpdesk) |
| 05 AI Smart Expense Assistant | 10 | [screenshots/05-expense-assistant](screenshots/05-expense-assistant) |
| 06 AI Shopping Advisor (Tavily) | 8 | [screenshots/06-shopping-advisor](screenshots/06-shopping-advisor) |
| Failure paths (03, 01, 04) | 5 | [screenshots/failure-paths](screenshots/failure-paths) |

Total: 57 screenshots.
