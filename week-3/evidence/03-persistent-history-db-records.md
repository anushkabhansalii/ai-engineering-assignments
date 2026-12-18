# Week 3 / 03 MongoDB records after the live run

Synthetic records read directly from MongoDB (database `w3-tutor-live`) right after the live run.

How history becomes model input: `Message.find({ conversationId }).sort({ createdAt: 1, _id: 1 }).select({ role: 1, content: 1, _id: 0 }).lean()` returns only that conversation's `{ role, content }` pairs, oldest first; the service then sends `[system prompt, ...those pairs, current prompt]` to Gemini. The conversation `_id` is the client's UUID string and its title is the first prompt, kept by `$setOnInsert`. The turn rejected during the provider failure and the one during the MongoDB outage were never written.

## `conversations` (2 documents)

```json
{
  "_id": "b7e1c2d3-4f5a-4b6c-8d7e-9f0a1b2c3d4e",
  "__v": 0,
  "createdAt": {
    "$date": "2026-12-18T02:30:46.268Z"
  },
  "title": "Which language did I say I prefer?",
  "updatedAt": {
    "$date": "2026-12-18T02:30:46.268Z"
  }
}
{
  "_id": "3f2c1e9a-8b7d-4c6e-9f10-1a2b3c4d5e6f",
  "__v": 0,
  "createdAt": {
    "$date": "2026-12-18T02:30:36.821Z"
  },
  "title": "My preferred language is JavaScript.",
  "updatedAt": {
    "$date": "2026-12-18T02:30:43.499Z"
  }
}
```

Indexes: `[[('_id', 1)], [('updatedAt', -1)]]`

## `messages` (8 documents)

```json
{
  "_id": {
    "$oid": "6b249acc8a0ad18802fde740"
  },
  "conversationId": "3f2c1e9a-8b7d-4c6e-9f10-1a2b3c4d5e6f",
  "role": "user",
  "content": "My preferred language is JavaScript.",
  "__v": 0,
  "createdAt": {
    "$date": "2026-12-18T02:30:36.827Z"
  },
  "updatedAt": {
    "$date": "2026-12-18T02:30:36.827Z"
  }
}
{
  "_id": {
    "$oid": "6b249acc8a0ad18802fde741"
  },
  "conversationId": "3f2c1e9a-8b7d-4c6e-9f10-1a2b3c4d5e6f",
  "role": "assistant",
  "content": "Got it! JavaScript is a fantastic language to start with, and we'll be using it for our examples. \n\nWhenever you're ready, let me know what you'd like to learn or build next!",
  "__v": 0,
  "createdAt": {
    "$date": "2026-12-18T02:30:36.828Z"
  },
  "updatedAt": {
    "$date": "2026-12-18T02:30:36.828Z"
  }
}
{
  "_id": {
    "$oid": "6b249acf8a0ad18802fde745"
  },
  "conversationId": "3f2c1e9a-8b7d-4c6e-9f10-1a2b3c4d5e6f",
  "role": "user",
  "content": "Show me a tiny closure example in my preferred language.",
  "__v": 0,
  "createdAt": {
    "$date": "2026-12-18T02:30:39.874Z"
  },
  "updatedAt": {
    "$date": "2026-12-18T02:30:39.874Z"
  }
}
{
  "_id": {
    "$oid": "6b249acf8a0ad18802fde746"
  },
  "conversationId": "3f2c1e9a-8b7d-4c6e-9f10-1a2b3c4d5e6f",
  "role": "assistant",
  "content": "A **closure** is just a function that remembers and has access to the variables in its outer scope, even after that outer function has finished running. \n\nThink of it like a backpack the inner function carries around with it.\n\nHere is a tiny example in JavaScript:\n\n```javascript\nfunction createGreeter(name) {\n  // 'name' is in the outer function's scope\n  return function() {\n    console.log(\"Hello, \" + name + \"!\");\n  };\n}\n\nconst sayHelloToAlice = createGreeter(\"Alice\");\n\n// Even though createGreeter finished running, \n// the inner function remembers \"Alice\"\nsayHelloToAlice(); // Output: Hello, Alice!\n```\n\nIn this code, `sayHelloToAlice` is a closure. It holds onto the `name` variable (\"Alice\") inside its personal backpack.\n\nWould you like to try changing this, or shall we look at another example?",
  "__v": 0,
  "createdAt": {
    "$date": "2026-12-18T02:30:39.874Z"
  },
  "updatedAt": {
    "$date": "2026-12-18T02:30:39.874Z"
  }
}
{
  "_id": {
    "$oid": "6b249ad3d6782fa719fe648d"
  },
  "conversationId": "3f2c1e9a-8b7d-4c6e-9f10-1a2b3c4d5e6f",
  "role": "user",
  "content": "Which language did I say I prefer?",
  "__v": 0,
  "createdAt": {
    "$date": "2026-12-18T02:30:43.505Z"
  },
  "updatedAt": {
    "$date": "2026-12-18T02:30:43.505Z"
  }
}
{
  "_id": {
    "$oid": "6b249ad3d6782fa719fe648e"
  },
  "conversationId": "3f2c1e9a-8b7d-4c6e-9f10-1a2b3c4d5e6f",
  "role": "assistant",
  "content": "You said your preferred language is JavaScript.",
  "__v": 0,
  "createdAt": {
    "$date": "2026-12-18T02:30:43.506Z"
  },
  "updatedAt": {
    "$date": "2026-12-18T02:30:43.506Z"
  }
}
{
  "_id": {
    "$oid": "6b249ad6d6782fa719fe6492"
  },
  "conversationId": "b7e1c2d3-4f5a-4b6c-8d7e-9f0a1b2c3d4e",
  "role": "user",
  "content": "Which language did I say I prefer?",
  "__v": 0,
  "createdAt": {
    "$date": "2026-12-18T02:30:46.271Z"
  },
  "updatedAt": {
    "$date": "2026-12-18T02:30:46.271Z"
  }
}
{
  "_id": {
    "$oid": "6b249ad6d6782fa719fe6493"
  },
  "conversationId": "b7e1c2d3-4f5a-4b6c-8d7e-9f0a1b2c3d4e",
  "role": "assistant",
  "content": "I do not have that context, as there is no previous conversation history mentioning your preferred language. \n\nWhich language are you planning to learn or work with? Let me know, and we can get started!",
  "__v": 0,
  "createdAt": {
    "$date": "2026-12-18T02:30:46.271Z"
  },
  "updatedAt": {
    "$date": "2026-12-18T02:30:46.271Z"
  }
}
```

Indexes: `[[('_id', 1)], [('conversationId', 1), ('createdAt', 1), ('_id', 1)]]`
