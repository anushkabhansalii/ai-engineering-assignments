# Week 1 / 01 model failure

Recorded 2026-12-17 21:19 IST against the real running server (live Gemini). API keys were supplied as environment variables and are not shown.

### 1. Model failure (server started with an invalid GEMINI_API_KEY) -> 502

`POST /support/reply` · expected **502**, got **502** · 0.1s · **PASS** (status)

Request:
```json
{"customerName":"Rahul","complaint":"I received a damaged product yesterday.","tone":"professional"}
```

Response:
```json
{
  "error": "AI service failed"
}
```

Server log:
```
Gemini call failed: {"error":{"code":400,"message":"API key not valid. Please pass a valid API key.","status":"INVALID_ARGUMENT","details":[{"@type":"type.googleapis.com/google.rpc.ErrorInfo","reason":"API_KEY_INVALID","domain":"googleapis.com","metadata":{"service":"generativelanguage.googleapis.com"}},{"@type":"type.googleapis.com/google.rpc.LocalizedMessage","locale":"en-US","message":"API key not valid. Please pass a valid API key."}]}}
```

### 2. Malformed JSON body -> 400

`POST /support/reply` · expected **400**, got **400** · 0.0s · **PASS** (status)

Request:
```json
{"customerName": "Rahul", "complaint":
```

Response:
```json
{
  "error": "Request body must be valid JSON"
}
```
