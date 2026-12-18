# Week 2 React UIs: browser test log

Real Chrome (Playwright) against the real servers, live Gemini and a local MongoDB. Screenshots are in `screenshots/`.

```
PASS 01 UI: preview shows 5 days and 7.5 hours
PASS 01 UI: nothing saved after preview
PASS 01 UI: nothing saved after regenerate
PASS 01 UI: confirm saves one AI plan with the edited text
RETRY Preview AI plan: attempt 1 showed: AI service failed to generate a plan. Try again.
PASS 01 UI: after the goal was edited, Save is blocked or preview reset
PASS 02 UI: 5 questions generated and saved
PASS 02 UI: feedback shown and saved
PASS 02 UI: count 11 -> visible 400 error
PASS 02 UI: after refresh, saved feedback is in history
PASS 03 UI: draft generated, saved as draft (not approved)
PASS 03 UI: explicit approve stores edited final text separately
PASS 03 UI: after refresh, approved feedback persists
12/12 UI checks passed
```

The RETRY line is a real transient Gemini failure during the run: the page showed the 502 message, saved nothing, and the retried preview succeeded.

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
```

Videos: `videos/`.
