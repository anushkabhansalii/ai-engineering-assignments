# AI Engineering Assignments

My solutions to the AI Engineering course assignments, organised by week.

| Week | Topics | Folder |
| --- | --- | --- |
| 1 | Gemini SDK, LangChain, agents, Tavily search, custom tools, Zod | [week-1](week-1) |
| 2 | MERN apps with AI: dynamic prompts, MongoDB persistence, preview/approval workflows | [week-2](week-2) |
| 3 | Conversation memory: stateless vs Array vs Map, multi-chat React UI, MongoDB history | [week-3](week-3) |

Each assignment is self-contained with its own README, `.env.example` and tests. API keys stay in local `.env` files and are never committed.

Test results and evidence for every assignment: [TEST_REPORT.md](TEST_REPORT.md).

## Run each app on localhost

### One-time setup (about 5 minutes)

You need Node 20+ and, for Weeks 2 and 3/03, MongoDB running locally:

```bash
brew tap mongodb/brew && brew install mongodb-community
brew services start mongodb-community
```

Then:

```bash
git clone https://github.com/anushkabhansalii/ai-engineering-assignments.git
cd ai-engineering-assignments
./setup-local.sh      # asks for your Gemini and Tavily keys once (hidden), writes every app's .env, installs everything
```

The `.env` files it writes are git-ignored and never committed.

### Start an app

Each command runs in its own terminal tab. Stop with `Ctrl+C`.

| App | Start | Try it |
| --- | --- | --- |
| Week 1 / 01-06 | `cd week-1/05-expense-assistant && npm start` (same for any `0X` folder) | Open that folder's `requests.http` in VS Code (REST Client extension) and click "Send Request", or paste into Postman. Agent tool calls print in the terminal. |
| Week 2 / 01 Study Plan | `cd week-2/01-study-plan/server && npm run seed && npm run dev`, then `cd week-2/01-study-plan/client && npm run dev` | http://localhost:5173, sign in as `student@example.com` / `classroom-demo`, Plans, Preview AI plan |
| Week 2 / 02 Interview Prep | `cd week-2/02-interview-prep/server && npm run seed && npm run dev`, then `cd week-2/02-interview-prep/client && npm run dev` | http://localhost:5174 |
| Week 2 / 03 Project Review | `cd week-2/03-project-review/server && npm run seed && npm run dev`, then `cd week-2/03-project-review/client && npm run dev` | http://localhost:5175 |
| Week 3 / 01 + 02 (Map memory) | `cd week-3/01-memory-tutor && npm start`, then `cd week-3/02-multi-chat-ui && npm run dev` | http://localhost:5176 (`npm run compare` in 01 prints the stateless vs array vs Map comparison) |
| Week 3 / 03 (MongoDB memory) | `cd week-3/03-persistent-history/server && npm start`, then `cd week-3/03-persistent-history/client && npm run dev` | http://localhost:5177 (stop 01 first; both APIs use port 8101) |

`npm test` in any app folder (or `week-1/`) runs the automated tests without API keys.

What every app looked like when tested (screenshots, videos, terminal logs, database records): the `evidence/` folder in each week, summarised in [TEST_REPORT.md](TEST_REPORT.md).
