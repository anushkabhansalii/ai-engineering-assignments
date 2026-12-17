# Week 3 chat UIs: browser test log

Real Chrome (Playwright). Network requests were captured to compare the conversationId actually sent.

## 02 multi-chat UI (Map backend), live Gemini

```
PASS Chat A: same UUID in both network requests | 643f33df-0757-49e4-b5d5-e30125797bb8
PASS Chat A recalls JavaScript | Tutor  You said you prefer JavaScript!
PASS New Chat B: new ID and blank transcript | fd9fdadf-829e-47b6-ab53-3698e7a4993c
PASS B request carries B's ID
PASS B gets no A history | Tutor  I do not have that context from our conversation history yet. What language would you like to learn or use?
PASS Switch back to A restores transcript
PASS During loading: chat switching and New Chat disabled
PASS Follow-up in A used A's ID
PASS Refresh: local chat list gone (no persistence claimed) | 1 chat in list
9/9 checks passed
```

## 03 persistent UI (MongoDB backend), live Gemini

```
PASS Chat A: same UUID in both network requests | 3d623133-304c-4b91-b878-c1a602568628
PASS Chat A recalls JavaScript | Tutor  You said you prefer JavaScript!
PASS New Chat B: new ID and blank transcript | 7b19769f-517e-464e-8785-e48b643a9be1
PASS B request carries B's ID
PASS B gets no A history | Tutor  I do not have that context from our conversation history yet. Which programming language do you prefer?
PASS Switch back to A restores transcript
PASS During loading: chat switching and New Chat disabled
PASS Follow-up in A used A's ID
PASS Refresh: saved chats listed again | 3 chats in list
9/9 checks passed
```

## Failure path and reopen-after-refresh (scripted model)

A live model cannot be made to fail on demand, so these runs use the real servers and real MongoDB with a scripted model in place of Gemini. A prompt containing FAIL makes the model throw, which the API turns into 502.

02 multi-chat UI:
```
PASS Chat A: same UUID in both network requests | d0f7512f-a147-48ed-aafc-63f4546a37d8
PASS Chat A recalls JavaScript | Tutor  [scripted] model saw 4 messages; preferred language: JavaScript
PASS New Chat B: new ID and blank transcript | f8ed2292-48a9-4376-8dbe-da2fedd6eab4
PASS B request carries B's ID
PASS B gets no A history | Tutor  [scripted] model saw 2 messages; preferred language: unknown
PASS Switch back to A restores transcript
PASS During loading: chat switching and New Chat disabled
PASS Follow-up in A used A's ID
PASS 502: error visible, no fabricated reply | Not sent: AI service failed. Your history was not changed.
PASS Refresh: local chat list gone (no persistence claimed) | 1 chat in list
10/10 checks passed
```

03 persistent UI:
```
PASS Chat A: same UUID in both network requests | 08548030-1f30-4776-9729-f1de0b4d1760
PASS Chat A recalls JavaScript | Tutor  [scripted] model saw 4 messages; preferred language: JavaScript
PASS New Chat B: new ID and blank transcript | 1fcdb4c4-2ffa-40ff-abea-f0dd2544cfcb
PASS B request carries B's ID
PASS B gets no A history | Tutor  [scripted] model saw 2 messages; preferred language: unknown
PASS Switch back to A restores transcript
PASS During loading: chat switching and New Chat disabled
PASS Follow-up in A used A's ID
PASS 502: error visible, no fabricated reply | Not sent: AI service failed. Nothing was saved.
PASS Refresh: saved chats listed again | 3 chats in list
10/10 checks passed
```
