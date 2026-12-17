# Week 3 / 01 Memory-Enabled Coding Tutor (Map): live evidence

Recorded 2026-12-17 21:29 IST against the real running server (live Gemini). API keys were supplied as environment variables and are not shown.

## Map memory: isolation and follow-ups (server log shows each model input)

### 1. Chat A: preferred language is JavaScript

`POST /api/tutor/chat` · expected **200**, got **200** · 0.8s · **PASS** (status)

Request:
```json
{"conversationId": "chat-A", "prompt": "My preferred language is JavaScript."}
```

Response:
```json
{
  "conversationId": "chat-A",
  "response": "Got it! JavaScript is a fantastic language to start with, and we will use it for our examples. \n\nWhat would you like to learn or practice today?"
}
```

Server log:
```
[model input] memory=map id=chat-A
  system: You are a patient coding tutor for beginners. Explain concep…
  user: My preferred language is JavaScript.
```

### 2. Chat B: preferred language is Python

`POST /api/tutor/chat` · expected **200**, got **200** · 6.8s · **PASS** (status)

Request:
```json
{"conversationId": "chat-B", "prompt": "My preferred language is Python."}
```

Response:
```json
{
  "conversationId": "chat-B",
  "response": "Got it! Python is a fantastic choice for beginners because it reads a lot like plain English. \n\nSince you're just getting started, here is a quick, runnable example in Python to say hello to the world:\n\n```python\nname = \"Python Learner\"\nprint(f\"Hello, {name}! Welcome to coding.\")\n```\n\nIf you copy and run this in your Python environment, it will print out a greeting using a variable. \n\nWhat would you like to learn next? We can cover variables, loops, functions, or whatever you're curious about!"
}
```

Server log:
```
[model input] memory=map id=chat-B
  system: You are a patient coding tutor for beginners. Explain concep…
  user: My preferred language is Python.
```

### 3. Chat A: which language? -> JavaScript

`POST /api/tutor/chat` · expected **200**, got **200** · 1.0s · **PASS** (status)

Request:
```json
{"conversationId": "chat-A", "prompt": "Which language did I say I prefer?"}
```

Response:
```json
{
  "conversationId": "chat-A",
  "response": "You said your preferred language is JavaScript!"
}
```

Server log:
```
[model input] memory=map id=chat-A
  system: You are a patient coding tutor for beginners. Explain concep…
  user: My preferred language is JavaScript.
  assistant: Got it! JavaScript is a fantastic language to start with, an…
  user: Which language did I say I prefer?
```

### 4. Chat B: which language? -> Python, not A's

`POST /api/tutor/chat` · expected **200**, got **200** · 5.4s · **PASS** (status)

Request:
```json
{"conversationId": "chat-B", "prompt": "Which language did I say I prefer?"}
```

Response:
```json
{
  "conversationId": "chat-B",
  "response": "You said your preferred language is Python!"
}
```

Server log:
```
[model input] memory=map id=chat-B
  system: You are a patient coding tutor for beginners. Explain concep…
  user: My preferred language is Python.
  assistant: Got it! Python is a fantastic choice for beginners because i…
  user: Which language did I say I prefer?
```

### 5. Chat C: closures example

`POST /api/tutor/chat` · expected **200**, got **200** · 6.7s · **PASS** (status)

Request:
```json
{"conversationId": "chat-C", "prompt": "I am a beginner learning closures. Explain with a small example."}
```

Response:
```json
{
  "conversationId": "chat-C",
  "response": "A **closure** is just a function that remembers and has access to variables from its outer scope, even after that outer function has finished running. \n\nThink of it like a backpack the function carries around. Inside the backpack are the variables it needs from where it was born.\n\nHere is a quick example in Python:\n\n```python\ndef make_multiplier(number_to_multiply_by):\n    # This is the outer function\n\n    def multiplier(x):\n        # This is the inner function (the closure)\n        return x * number_to_multiply_by\n\n    return multiplier\n\n\n# Create a function that always multiplies by 3\ndouble = make_multiplier(3)\n\nprint(double(5))  # Output: 15\n```\n\n**How it works:**\n1. `make_multiplier(3)` runs and finishes. Normally, its variables would disappear.\n2. But the inner `multiplier` function remembers that `number_to_multiply_by` was `3`.\n3. When we call `double(5)`, it still has access to that `3` tucked away in its \"backpack\" and returns `15`. \n\nWould you like to see this in another language, or try a quick practice exercise?"
}
```

Server log:
```
[model input] memory=map id=chat-C
  system: You are a patient coding tutor for beginners. Explain concep…
  user: I am a beginner learning closures. Explain with a small exam…
```

### 6. Chat C: simplify the previous example (uses previous assistant message)

`POST /api/tutor/chat` · expected **200**, got **200** · 6.8s · **PASS** (status)

Request:
```json
{"conversationId": "chat-C", "prompt": "Simplify the previous example even more."}
```

Response:
```json
{
  "conversationId": "chat-C",
  "response": "Here is an even simpler example using a counter. \n\n```python\ndef outer():\n    count = 0  # The variable to remember\n\n    def inner():\n        nonlocal count\n        count += 1\n        return count\n\n    return inner\n\n\nmy_counter = outer()\n\nprint(my_counter())  # Output: 1\nprint(my_counter())  # Output: 2\n```\n\n**Why it's simpler:**\n1. `outer()` creates a variable called `count`.\n2. The `inner` function uses `count`. \n3. Every time you call `my_counter()`, it remembers the previous `count` and adds 1 to it. The \"backpack\" keeps the score!"
}
```

Server log:
```
[model input] memory=map id=chat-C
  system: You are a patient coding tutor for beginners. Explain concep…
  user: I am a beginner learning closures. Explain with a small exam…
  assistant: A **closure** is just a function that remembers and has acce…
  user: Simplify the previous example even more.
```

## Clear one conversation

### 1. DELETE chat A -> 204

`DELETE /api/tutor/conversations/chat-A` · expected **204**, got **204** · 0.0s · **PASS** (status)

Response:
```json

```

### 2. Chat A after clear: empty history

`POST /api/tutor/chat` · expected **200**, got **200** · 0.5s · **PASS** (status)

Request:
```json
{"conversationId": "chat-A", "prompt": "Which language did I say I prefer?"}
```

Response:
```json
{
  "conversationId": "chat-A",
  "response": "I do not have that context from our conversation history yet. Which programming language do you prefer?"
}
```

Server log:
```
[model input] memory=map id=chat-A
  system: You are a patient coding tutor for beginners. Explain concep…
  user: Which language did I say I prefer?
```

### 3. Chat B after clearing A: unaffected

`POST /api/tutor/chat` · expected **200**, got **200** · 1.5s · **PASS** (status)

Request:
```json
{"conversationId": "chat-B", "prompt": "Remind me which language I prefer."}
```

Response:
```json
{
  "conversationId": "chat-B",
  "response": "You said your preferred language is Python."
}
```

Server log:
```
[model input] memory=map id=chat-B
  system: You are a patient coding tutor for beginners. Explain concep…
  user: My preferred language is Python.
  assistant: Got it! Python is a fantastic choice for beginners because i…
  user: Which language did I say I prefer?
  assistant: You said your preferred language is Python!
  user: Remind me which language I prefer.
```

## Invalid input

### 1. Missing conversationId -> 400

`POST /api/tutor/chat` · expected **400**, got **400** · 0.0s · **PASS** (status)

Request:
```json
{"prompt": "hi"}
```

Response:
```json
{
  "error": "conversationId must be 1-100 letters, digits, hyphens or underscores"
}
```

### 2. Empty prompt -> 400

`POST /api/tutor/chat` · expected **400**, got **400** · 0.0s · **PASS** (status)

Request:
```json
{"conversationId": "chat-A", "prompt": "  "}
```

Response:
```json
{
  "error": "prompt must be 1-4000 characters and not blank"
}
```

### 3. ID with invalid characters -> 400

`POST /api/tutor/chat` · expected **400**, got **400** · 0.0s · **PASS** (status)

Request:
```json
{"conversationId": "chat A!", "prompt": "hi"}
```

Response:
```json
{
  "error": "conversationId must be 1-100 letters, digits, hyphens or underscores"
}
```

### 4. Malformed JSON -> 400

`POST /api/tutor/chat` · expected **400**, got **400** · 0.0s · **PASS** (status)

Request:
```json
{"conversationId":
```

Response:
```json
{
  "error": "Request body must be valid JSON"
}
```

## Restart: Map histories disappear

### 1. Chat B after server restart: no history

`POST /api/tutor/chat` · expected **200**, got **200** · 0.6s · **PASS** (status)

Request:
```json
{"conversationId": "chat-B", "prompt": "Which language did I say I prefer?"}
```

Response:
```json
{
  "conversationId": "chat-B",
  "response": "I do not have that context from our conversation history yet. Which programming language do you prefer?"
}
```

Server log:
```
[model input] memory=map id=chat-B
  system: You are a patient coding tutor for beginners. Explain concep…
  user: Which language did I say I prefer?
```

## Model failure

### 1. Invalid Gemini key -> 502, turn not stored

`POST /api/tutor/chat` · expected **502**, got **502** · 0.1s · **PASS** (status)

Request:
```json
{"conversationId": "chat-F", "prompt": "My preferred language is Go."}
```

Response:
```json
{
  "error": "AI service failed. Your history was not changed."
}
```

Server log:
```
[model input] memory=map id=chat-F
  system: You are a patient coding tutor for beginners. Explain concep…
  user: My preferred language is Go.
Model call failed: API key not valid. Please pass a valid API key.
```

### 2. Next request on the same ID still has empty history (trace shows 2 messages)

`POST /api/tutor/chat` · expected **502**, got **502** · 0.0s · **PASS** (status)

Request:
```json
{"conversationId": "chat-F", "prompt": "Which language?"}
```

Response:
```json
{
  "error": "AI service failed. Your history was not changed."
}
```

Server log:
```
[model input] memory=map id=chat-F
  system: You are a patient coding tutor for beginners. Explain concep…
  user: Which language?
Model call failed: API key not valid. Please pass a valid API key.
```
