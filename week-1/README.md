# Week 1 · AI Engineering Assignments

Solutions to the six [Week 1 assignments](https://github.com/mrinal1224/L-D-AI-Engineering-2028-A/tree/main/assignments/week-1): backend AI apps built with Node.js, Express, the Gemini SDK, LangChain, Tavily and Zod.

| # | Assignment | Endpoint | Port | Concept |
| --- | --- | --- | --- | --- |
| 01 | [AI Customer Support Assistant](01-customer-support) | `POST /support/reply` | 3001 | Native Gemini SDK |
| 02 | [AI Interview Feedback System](02-interview-evaluator) | `POST /interview/evaluate` | 3002 | LangChain `llm.invoke()` |
| 03 | [AI Career Research Assistant](03-career-research) | `POST /career/analyze` | 3003 | Agent + Tavily |
| 04 | [AI University Helpdesk Agent](04-university-helpdesk) | `POST /helpdesk/chat` | 3004 | Custom tool |
| 05 | [AI Smart Expense Assistant](05-expense-assistant) | `POST /expenses/chat` | 3005 | Multiple custom tools |
| 06 | [AI Shopping Advisor](06-shopping-advisor) | `POST /shopping/chat` | 3006 | Custom tools + Tavily |

All optional bonuses are done: reference answer (02), `weeksAvailable` (03), authorized `add_expense` (05), bundle price tool (06).

## Quick start

```bash
cd week-1
npm run install:all          # installs every assignment
npm test                     # runs all 54 offline tests, no API keys needed

cd 04-university-helpdesk
cp .env.example .env         # add GEMINI_API_KEY (and TAVILY_API_KEY for 03 and 06)
npm start
```

Each folder is self-contained with its own `package.json`, `.env.example`, `README.md`, `requests.http` (5+ sample requests for VS Code REST Client or Postman) and `test/`.

## Shared conventions

- **Structure:** `src/config.js` (clients, created once) · `src/app.js` (Express app, dependencies injected) · `src/server.js` (wires real clients and listens).
- **Validation first:** bad input returns `400` before any paid model call. Malformed JSON also returns `400`.
- **Status codes:** `200 {"response": "..."}` on success · `502` on upstream AI failure or empty answer · `404` unknown route.
- **Secrets:** keys only come from `.env` (git-ignored). Startup fails fast if a key is missing and never prints it.
- **Agents:** only the final AI message text is returned. Tool calls and results are logged to the terminal (`[tool]`, `[agent]`), never sent to clients.
- **Untrusted text:** user input and web results are fenced and marked as data in prompts.
- **Resilience:** LangChain models use `maxRetries: 2` and runs have a timeout, so failures return `502` in seconds rather than minutes.
- **Grounding in code:** in 03 and 06, URLs that search did not actually return are stripped from answers. In 03, a search failure is always disclosed.

## How the tests work

The tests need no API keys. They:

- check business logic against the reference values in each brief (for example the expense totals and the laptop filter)
- call every tool through `tool.invoke()`, including Zod rejection of invalid input
- start the real Express app and check every `200`, `400` and `502` path
- run the **real LangChain `createAgent` loop** with a scripted chat model, so real tools (and the real `TavilySearch` tool, with only its network call stubbed) execute and their output reaches the final answer

Live answers depend on your Gemini and Tavily keys. Run `requests.http` in each folder to see them. Recorded live runs (responses plus tool-execution logs) are in [evidence/](evidence), summarised in [TEST_REPORT.md](../TEST_REPORT.md).
