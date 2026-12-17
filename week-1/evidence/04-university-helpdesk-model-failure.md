# Week 1 / 04 model failure

Recorded 2026-12-17 21:20 IST against the real running server (live Gemini). API keys were supplied as environment variables and are not shown.

### 1. Agent model failure (invalid GEMINI_API_KEY) -> 502

`POST /helpdesk/chat` · expected **502**, got **502** · 0.1s · **PASS** (status)

Request:
```json
{"prompt":"When must I pay fees?"}
```

Response:
```json
{
  "error": "AI service failed"
}
```

Server log:
```
Agent call failed: API key not valid. Please pass a valid API key.
```

### 2. Malformed JSON body -> 400

`POST /helpdesk/chat` · expected **400**, got **400** · 0.0s · **PASS** (status)

Request:
```json
{"prompt":
```

Response:
```json
{
  "error": "Request body must be valid JSON"
}
```
