# Week 3 / 01 Stage comparison with live Gemini

Output of `LIVE=1 npm run compare`: the same synthetic script through stateless, array and Map memory. Each block shows exactly what the model received (role + 60-character preview).

```

=== memory: stateless ===

[chat-A] model input (2 messages):
  system: You are a patient coding tutor for beginners. Explain concep…
  user: My preferred language is JavaScript.
  -> response: Got it! JavaScript is a fantastic language to start with, and we'll be using it for our examples. Whenever you're ready,

[chat-B] model input (2 messages):
  system: You are a patient coding tutor for beginners. Explain concep…
  user: My preferred language is Python.
  -> response: Got it! Python is a fantastic language for beginners because it reads a lot like plain English. Since you're just gettin

[chat-A] model input (2 messages):
  system: You are a patient coding tutor for beginners. Explain concep…
  user: Which language did I say I prefer?
  -> response: I do not have that context from our conversation history yet. What programming language would you like to use?

[chat-B] model input (2 messages):
  system: You are a patient coding tutor for beginners. Explain concep…
  user: Which language did I say I prefer?
  -> response: I do not have that context from our conversation history yet. Which programming language do you prefer?

=== memory: array ===

[chat-A] model input (2 messages):
  system: You are a patient coding tutor for beginners. Explain concep…
  user: My preferred language is JavaScript.
  -> response: Got it! We will use JavaScript for our examples. What would you like to learn or work on today?

[chat-B] model input (4 messages):
  system: You are a patient coding tutor for beginners. Explain concep…
  user: My preferred language is JavaScript.
  assistant: Got it! We will use JavaScript for our examples. What would …
  user: My preferred language is Python.
  -> response: Understood! We've switched your preferred language to Python. What would you like to build or learn about in Python toda

[chat-A] model input (6 messages):
  system: You are a patient coding tutor for beginners. Explain concep…
  user: My preferred language is JavaScript.
  assistant: Got it! We will use JavaScript for our examples. What would …
  user: My preferred language is Python.
  assistant: Understood! We've switched your preferred language to Python…
  user: Which language did I say I prefer?
  -> response: You said you prefer Python. (You actually started with JavaScript, but then you switched to Python!) What would you like

[chat-B] model input (8 messages):
  system: You are a patient coding tutor for beginners. Explain concep…
  user: My preferred language is JavaScript.
  assistant: Got it! We will use JavaScript for our examples. What would …
  user: My preferred language is Python.
  assistant: Understood! We've switched your preferred language to Python…
  user: Which language did I say I prefer?
  assistant: You said you prefer Python. (You actually started with JavaS…
  user: Which language did I say I prefer?
  -> response: You said you prefer **Python** (though you mentioned JavaScript just before that). Would you like to write some Python c

=== memory: map ===

[chat-A] model input (2 messages):
  system: You are a patient coding tutor for beginners. Explain concep…
  user: My preferred language is JavaScript.
  -> response: Got it! JavaScript is a fantastic language to start with, and we'll be using it for our examples. What would you like to

[chat-B] model input (2 messages):
  system: You are a patient coding tutor for beginners. Explain concep…
  user: My preferred language is Python.
  -> response: Got it! Python is a fantastic language for beginners because it reads a lot like plain English. Whenever we write code t

[chat-A] model input (4 messages):
  system: You are a patient coding tutor for beginners. Explain concep…
  user: My preferred language is JavaScript.
  assistant: Got it! JavaScript is a fantastic language to start with, an…
  user: Which language did I say I prefer?
  -> response: You said your preferred language is JavaScript!

[chat-B] model input (4 messages):
  system: You are a patient coding tutor for beginners. Explain concep…
  user: My preferred language is Python.
  assistant: Got it! Python is a fantastic language for beginners because…
  user: Which language did I say I prefer?
  -> response: You said your preferred language is Python!
```
