# 03 · AI Career Research Assistant

A search-enabled agent (`createAgent` + **Tavily Search**) that researches current job requirements and builds a learning roadmap.

## Setup and run

```bash
cd 03-career-research
npm install
cp .env.example .env   # add GEMINI_API_KEY and TAVILY_API_KEY
npm start              # http://localhost:3003
npm test
```

## Endpoint

`POST /career/analyze`

| Field | Type | Rules |
| --- | --- | --- |
| targetRole | string | required |
| currentSkills | string[] | required array, empty allowed, max 50 items |
| experienceLevel | string | required |
| location | string | required |
| weeksAvailable | integer | optional bonus, 1 to 52 (default 4) |

The `response` string has six sections: market requirements (from search), existing strengths, skill gaps and priorities, week-by-week roadmap, project ideas, and sources.

`400` invalid input · `502` model failure or empty answer.

## How it works

- `TavilySearch` (`maxResults: 5`, basic depth) and `ChatGoogle` are created once.
- The system prompt makes search mandatory before any market claim, asks for 2 to 3 focused queries, and forbids invented vacancies, statistics or links.
- The student profile is sent as a clearly labelled data block. An empty skills array is described as "beginner".
- **Code-level grounding** (`src/sources.js`), on top of the prompt:
  - any URL in the answer that Tavily did not actually return is replaced with `[link removed: not returned by search]`
  - if search failed or never ran, a disclosure note is appended, even if the model forgot to say it
- The terminal logs each tool request and result (`[agent] ...`), so tool execution is visible. Clients only receive the final text.

## Testing

`requests.http` covers frontend, backend, AI engineer with no skills, a different location, missing role, a bad skills type, and the bonus. To simulate search failure, start with `TAVILY_API_KEY=invalid`. Automated tests run the **real TavilySearch tool** with only its network call stubbed, and check real URLs are kept, invented ones removed and failures disclosed.
