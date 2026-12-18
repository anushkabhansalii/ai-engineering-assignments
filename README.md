# AI Engineering Assignments

My solutions to the AI Engineering course assignments, organised by week.

| Week | Topics | Folder |
| --- | --- | --- |
| 1 | Gemini SDK, LangChain, agents, Tavily search, custom tools, Zod | [week-1](week-1) |
| 2 | MERN apps with AI: dynamic prompts, MongoDB persistence, preview/approval workflows | [week-2](week-2) |
| 3 | Conversation memory: stateless vs Array vs Map, multi-chat React UI, MongoDB history | [week-3](week-3) |

Each assignment is self-contained with its own README, `.env.example` and tests. API keys stay in local `.env` files and are never committed.

Test results and evidence for every assignment: [TEST_REPORT.md](TEST_REPORT.md).

## Check it yourself

You need Node 20+ and, for Weeks 2 and 3, a local MongoDB (`brew install mongodb-community && brew services start mongodb-community`) or an Atlas URI.

```bash
git clone https://github.com/anushkabhansalii/ai-engineering-assignments.git
cd ai-engineering-assignments

# Week 1 (example: the expense agent). Same pattern for every 0X folder.
cd week-1/05-expense-assistant
npm install
cp .env.example .env        # add GEMINI_API_KEY (and TAVILY_API_KEY for 03 and 06)
npm start                   # then send the requests in requests.http (VS Code REST Client or Postman)

# Week 2 (example: interview prep). Each app has server/ and client/.
cd week-2/02-interview-prep/server && npm install && cp .env.example .env && npm run seed && npm run dev
cd week-2/02-interview-prep/client && npm install && npm run dev      # open the printed localhost URL

# Week 3: tutor API + chat UI
cd week-3/01-memory-tutor && npm install && cp .env.example .env && npm start
cd week-3/02-multi-chat-ui && npm install && npm run dev
```

`npm test` in any app folder (or in `week-1/`) runs the automated tests without API keys.

What each run looked like when tested (screenshots, videos, terminal logs, database records): the `evidence/` folder in each week.
