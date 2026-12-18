# Week 3 / 03 Persistent Conversation History (MongoDB): live evidence

Recorded 2026-12-18 08:01 IST against the real running server (live Gemini). API keys were supplied as environment variables and are not shown.

## Persisting turns

### 1. Fresh ID, first turn -> 1 conversation, 2 messages

`POST /api/tutor/chat` · expected **200**, got **200** · 0.6s · **PASS** (status)

Request:
```json
{"conversationId": "3f2c1e9a-8b7d-4c6e-9f10-1a2b3c4d5e6f", "prompt": "My preferred language is JavaScript."}
```

Response:
```json
{
  "conversationId": "3f2c1e9a-8b7d-4c6e-9f10-1a2b3c4d5e6f",
  "response": "Got it! JavaScript is a fantastic language to start with, and we'll be using it for our examples. \n\nWhenever you're ready, let me know what you'd like to learn or build next!"
}

// check: conversations=1 messages=2
```

Server log:
```
[model input] memory=mongodb id=3f2c1e9a-8b7d-4c6e-9f10-1a2b3c4d5e6f
  system: You are a patient coding tutor for beginners. Explain concep…
  user: My preferred language is JavaScript.
```

### 2. Second turn, same ID -> same metadata, 4 messages

`POST /api/tutor/chat` · expected **200**, got **200** · 1.0s · **PASS** (status)

Request:
```json
{"conversationId": "3f2c1e9a-8b7d-4c6e-9f10-1a2b3c4d5e6f", "prompt": "Show me a tiny closure example in my preferred language."}
```

Response:
```json
{
  "conversationId": "3f2c1e9a-8b7d-4c6e-9f10-1a2b3c4d5e6f",
  "response": "A **closure** is just a function that remembers and has access to the variables in its outer scope, even after that outer function has finished running. \n\nThink of it like a backpack the inner function carries around with it.\n\nHere is a tiny example in JavaScript:\n\n```javascript\nfunction createGreeter(name) {\n  // 'name' is in the outer function's scope\n  return function() {\n    console.log(\"Hello, \" + name + \"!\");\n  };\n}\n\nconst sayHelloToAlice = createGreeter(\"Alice\");\n\n// Even though createGreeter finished running, \n// the inner function remembers \"Alice\"\nsayHelloToAlice(); // Output: Hello, Alice!\n```\n\nIn this code, `sayHelloToAlice` is a closure. It holds onto the `name` variable (\"Alice\") inside its personal backpack.\n\nWould you like to try changing this, or shall we look at another example?"
}

// check: conversations=1 messages=4 title='My preferred language is JavaScript.'
```

Server log:
```
[model input] memory=mongodb id=3f2c1e9a-8b7d-4c6e-9f10-1a2b3c4d5e6f
  system: You are a patient coding tutor for beginners. Explain concep…
  user: My preferred language is JavaScript.
  assistant: Got it! JavaScript is a fantastic language to start with, an…
  user: Show me a tiny closure example in my preferred language.
```

## Restart backend and reuse the ID

### 1. After restart: stored history informs the answer

`POST /api/tutor/chat` · expected **200**, got **200** · 1.0s · **PASS** (status)

Request:
```json
{"conversationId": "3f2c1e9a-8b7d-4c6e-9f10-1a2b3c4d5e6f", "prompt": "Which language did I say I prefer?"}
```

Response:
```json
{
  "conversationId": "3f2c1e9a-8b7d-4c6e-9f10-1a2b3c4d5e6f",
  "response": "You said your preferred language is JavaScript."
}

// check: conversations=1 messages=6
```

Server log:
```
[model input] memory=mongodb id=3f2c1e9a-8b7d-4c6e-9f10-1a2b3c4d5e6f
  system: You are a patient coding tutor for beginners. Explain concep…
  user: My preferred language is JavaScript.
  assistant: Got it! JavaScript is a fantastic language to start with, an…
  user: Show me a tiny closure example in my preferred language.
  assistant: A **closure** is just a function that remembers and has acce…
  user: Which language did I say I prefer?
```

### 2. Different ID: none of A's messages in context

`POST /api/tutor/chat` · expected **200**, got **200** · 0.8s · **PASS** (status)

Request:
```json
{"conversationId": "b7e1c2d3-4f5a-4b6c-8d7e-9f0a1b2c3d4e", "prompt": "Which language did I say I prefer?"}
```

Response:
```json
{
  "conversationId": "b7e1c2d3-4f5a-4b6c-8d7e-9f0a1b2c3d4e",
  "response": "I do not have that context, as there is no previous conversation history mentioning your preferred language. \n\nWhich language are you planning to learn or work with? Let me know, and we can get started!"
}

// check: conversations=1 messages=2
```

Server log:
```
[model input] memory=mongodb id=b7e1c2d3-4f5a-4b6c-8d7e-9f0a1b2c3d4e
  system: You are a patient coding tutor for beginners. Explain concep…
  user: Which language did I say I prefer?
```

## History API (no model calls)

### 1. List conversations, latest first

`GET /api/conversations` · expected **200**, got **200** · 0.0s · **PASS** (status)

Response:
```json
[
  {
    "id": "b7e1c2d3-4f5a-4b6c-8d7e-9f0a1b2c3d4e",
    "title": "Which language did I say I prefer?",
    "updatedAt": "2026-12-18T02:30:46.268Z"
  },
  {
    "id": "3f2c1e9a-8b7d-4c6e-9f10-1a2b3c4d5e6f",
    "title": "My preferred language is JavaScript.",
    "updatedAt": "2026-12-18T02:30:43.499Z"
  }
]

// check: order=['b7e1c2d3', '3f2c1e9a']
```

### 2. Read conversation A: ordered role/content

`GET /api/conversations/3f2c1e9a-8b7d-4c6e-9f10-1a2b3c4d5e6f/messages` · expected **200**, got **200** · 0.0s · **PASS** (status)

Response:
```json
{
  "conversationId": "3f2c1e9a-8b7d-4c6e-9f10-1a2b3c4d5e6f",
  "messages": [
    {
      "role": "user",
      "content": "My preferred language is JavaScript."
    },
    {
      "role": "assistant",
      "content": "Got it! JavaScript is a fantastic language to start with, and we'll be using it for our examples. \n\nWhenever you're ready, let me know what you'd like to learn or build next!"
    },
    {
      "role": "user",
      "content": "Show me a tiny closure example in my preferred language."
    },
    {
      "role": "assistant",
      "content": "A **closure** is just a function that remembers and has access to the variables in its outer scope, even after that outer function has finished running. \n\nThink of it like a backpack the inner function carries around with it.\n\nHere is a tiny example in JavaScript:\n\n```javascript\nfunction createGreeter(name) {\n  // 'name' is in the outer function's scope\n  return function() {\n    console.log(\"Hello, \" + name + \"!\");\n  };\n}\n\nconst sayHelloToAlice = createGreeter(\"Alice\");\n\n// Even though createGreeter finished running, \n// the inner function remembers \"Alice\"\nsayHelloToAlice(); // Output: Hello, Alice!\n```\n\nIn this code, `sayHelloToAlice` is a closure. It holds onto the `name` variable (\"Alice\") inside its personal backpack.\n\nWould you like to try changing this, or shall we look at another example?"
    },
    {
      "role": "user",
      "content": "Which language did I say I prefer?"
    },
    {
      "role": "assistant",
      "content": "You said your preferred language is JavaScript."
    }
  ]
}

// check: roles=['user', 'assistant', 'user', 'assistant', 'user', 'assistant']
```

### 3. Unknown conversation -> 404

`GET /api/conversations/does-not-exist/messages` · expected **404**, got **404** · 0.0s · **PASS** (status)

Response:
```json
{
  "error": "Conversation not found"
}
```

### 4. Invalid ID -> 400

`GET /api/conversations/bad%20id/messages` · expected **400**, got **400** · 0.0s · **PASS** (status)

Response:
```json
{
  "error": "Invalid conversation ID"
}
```

### 5. Empty prompt -> 400

`POST /api/tutor/chat` · expected **400**, got **400** · 0.0s · **PASS** (status)

Request:
```json
{"conversationId": "3f2c1e9a-8b7d-4c6e-9f10-1a2b3c4d5e6f", "prompt": ""}
```

Response:
```json
{
  "error": "prompt must be 1-4000 characters and not blank"
}
```

## Provider failure

### 1. Invalid Gemini key -> 502, no new turn written

`POST /api/tutor/chat` · expected **502**, got **502** · 0.1s · **PASS** (status)

Request:
```json
{"conversationId": "3f2c1e9a-8b7d-4c6e-9f10-1a2b3c4d5e6f", "prompt": "This should not be saved."}
```

Response:
```json
{
  "error": "AI service failed. Nothing was saved."
}

// check: before conversations=2 messages=8 | after conversations=2 messages=8
```

Server log:
```
[model input] memory=mongodb id=3f2c1e9a-8b7d-4c6e-9f10-1a2b3c4d5e6f
  system: You are a patient coding tutor for beginners. Explain concep…
  user: My preferred language is JavaScript.
  assistant: Got it! JavaScript is a fantastic language to start with, an…
  user: Show me a tiny closure example in my preferred language.
  assistant: A **closure** is just a function that remembers and has acce…
  user: Which language did I say I prefer?
  assistant: You said your preferred language is JavaScript.
  user: This should not be saved.
Model call failed: API key not valid. Please pass a valid API key.
```

## Database unavailable

### 1. MongoDB stopped: chat -> controlled 500, no false success

`POST /api/tutor/chat` · expected **500**, got **500** · 5.0s · **PASS** (status)

Request:
```json
{"conversationId": "3f2c1e9a-8b7d-4c6e-9f10-1a2b3c4d5e6f", "prompt": "Is the database up?"}
```

Response:
```json
{
  "error": "Database error. The turn was not saved."
}
```

Server log:
```
Database error: MongoServerSelectionError
```

### 2. MongoDB stopped: list -> 500

`GET /api/conversations` · expected **500**, got **500** · 5.0s · **PASS** (status)

Response:
```json
{
  "error": "Database or server error"
}
```

Server log:
```
Server error: MongoServerSelectionError
```

### 3. MongoDB back: nothing partial was written during the outage

`GET /api/conversations/3f2c1e9a-8b7d-4c6e-9f10-1a2b3c4d5e6f/messages` · expected **200**, got **200** · 0.0s · **PASS** (status)

Response:
```json
{
  "conversationId": "3f2c1e9a-8b7d-4c6e-9f10-1a2b3c4d5e6f",
  "messages": [
    {
      "role": "user",
      "content": "My preferred language is JavaScript."
    },
    {
      "role": "assistant",
      "content": "Got it! JavaScript is a fantastic language to start with, and we'll be using it for our examples. \n\nWhenever you're ready, let me know what you'd like to learn or build next!"
    },
    {
      "role": "user",
      "content": "Show me a tiny closure example in my preferred language."
    },
    {
      "role": "assistant",
      "content": "A **closure** is just a function that remembers and has access to the variables in its outer scope, even after that outer function has finished running. \n\nThink of it like a backpack the inner function carries around with it.\n\nHere is a tiny example in JavaScript:\n\n```javascript\nfunction createGreeter(name) {\n  // 'name' is in the outer function's scope\n  return function() {\n    console.log(\"Hello, \" + name + \"!\");\n  };\n}\n\nconst sayHelloToAlice = createGreeter(\"Alice\");\n\n// Even though createGreeter finished running, \n// the inner function remembers \"Alice\"\nsayHelloToAlice(); // Output: Hello, Alice!\n```\n\nIn this code, `sayHelloToAlice` is a closure. It holds onto the `name` variable (\"Alice\") inside its personal backpack.\n\nWould you like to try changing this, or shall we look at another example?"
    },
    {
      "role": "user",
      "content": "Which language did I say I prefer?"
    },
    {
      "role": "assistant",
      "content": "You said your preferred language is JavaScript."
    }
  ]
}

// check: 6 messages (expected 6)
```
