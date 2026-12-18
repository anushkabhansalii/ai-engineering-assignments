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

## Recorded again with video (18 December)

```
PASS 01 UI: preview shows 5 days and 7.5 hours
PASS 01 UI: nothing saved after preview
PASS 01 UI: nothing saved after regenerate
PASS 01 UI: confirm saves one AI plan with the edited text
PASS 01 UI: after the goal was edited, Save is blocked or preview reset
PASS 02 UI: 5 questions generated and saved
PASS 02 UI: feedback shown and saved
PASS 02 UI: count 11 -> visible 400 error
PASS 02 UI: after refresh, saved feedback is in history
PASS 03 UI: draft generated, saved as draft (not approved)
PASS 03 UI: explicit approve stores edited final text separately
PASS 03 UI: after refresh, approved feedback persists
12/12 UI checks passed
PASS Chat A: same UUID in both network requests | a30fa273-2a37-44e7-bf28-98f7e6310603
PASS Chat A recalls JavaScript | Tutor  You said you prefer JavaScript!   What would you like to do with it today?
PASS New Chat B: new ID and blank transcript | 129cd6cd-df80-4994-b2b3-2715c4478a0c
PASS B request carries B's ID
PASS B gets no A history | Tutor  I do not have that context from our conversation history yet. Which programming language do you prefer?
PASS Switch back to A restores transcript
PASS During loading: chat switching and New Chat disabled
PASS Follow-up in A used A's ID
PASS Refresh: local chat list gone (no persistence claimed) | 1 chat in list
9/9 checks passed
PASS Chat A: same UUID in both network requests | 1eeb2041-c0bd-44b4-adc1-44fdb231218d
PASS Chat A recalls JavaScript | Tutor  You said you prefer JavaScript!
PASS New Chat B: new ID and blank transcript | f9cb2d6b-8d43-48f3-b4ec-20080aec0428
PASS B request carries B's ID
PASS B gets no A history | Tutor  I do not have that context from our conversation history yet. Which programming language do you prefer?
PASS Switch back to A restores transcript
PASS During loading: chat switching and New Chat disabled
PASS Follow-up in A used A's ID
PASS Refresh: saved chats listed again | 3 chats in list
9/9 checks passed
```

Videos: `videos/`.
