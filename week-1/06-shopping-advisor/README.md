# 06 · AI Shopping Advisor and Market Comparison Agent

One agent with **three custom catalogue tools, a bonus bundle-price tool and Tavily Search**. Store facts come from code; online facts come from search.

## Setup and run

```bash
cd 06-shopping-advisor
npm install
cp .env.example .env   # add GEMINI_API_KEY and TAVILY_API_KEY
npm start              # http://localhost:3006
npm test
```

## Endpoint

`POST /shopping/chat` with `{"prompt": "..."}` (non-blank string, max 1500 chars).

`200 {"response": "..."}` · `400` invalid prompt · `502` model failure or empty answer.

## Tools

| Tool | Type | Input (Zod) | Responsibility |
| --- | --- | --- | --- |
| search_product | custom | `productName` | exact or word-partial name lookup with price, RAM, stock |
| filter_products | custom | `category`, `maxPrice?` (inclusive, >= 0), `minRamGB?` (> 0) | category/budget/RAM filter in JS, includes `stock` and `inStock` |
| check_stock | custom | `productName` | availability |
| calculate_bundle_price | custom, bonus | `items[{productName, quantity}]`, `budget?` | exact combined price, stock check, budget check |
| tavily_search | external | `query` | online prices and specs, only for comparisons or market research |

## Design choices

- RAM is stored as text (`"16GB"`), so `parseRamGB()` converts it to a number. Accessories have no RAM and are excluded when a RAM minimum is set.
- Out-of-stock products stay in filter results with `inStock: false` so the agent can mention them, but the prompt forbids recommending them as purchasable.
- The prompt names the evidence source for each kind of claim: store data from custom tools, totals from the bundle tool, online prices from Tavily, general questions answered directly.
- Comparisons label "Our store" and "Online" prices and must disclose when model or configuration may differ.
- `src/sources.js` removes any URL in the answer that Tavily did not return.
- Each request logs which tools ran (`[shopping] tools used: ...`), so you can check that internal questions did not trigger a web search.

## Testing

`requests.http` covers all seven acceptance prompts plus an empty prompt. Tests check the reference answers (MacBook Air INR 90,000; Lenovo/ASUS/Dell within 60,000; Dell out of stock; ASUS the only available 16GB pick; inclusive max price) and run the full agent with the real Tavily tool, network stubbed.
