# Week 1 / 04 University Helpdesk: live evidence

Recorded 2026-12-17 21:07 IST against the real running server (live Gemini). API keys were supplied as environment variables and are not shown.

### 1. 1. Library at 9 PM -> yes, within 8 AM to 10 PM

`POST /helpdesk/chat` · expected **200**, got **200** · 2.0s · **PASS** (status)

Request:
```json
{"prompt":"Can I enter the library at 9 PM?"}
```

Response:
```json
{
  "response": "Yes, you can enter the library at 9 PM because it is open until 10 PM."
}
```

Server log:
```
[tool] get_university_information(topic="library") -> found
[agent] model requested get_university_information({"topic":"library"})
[agent] tool get_university_information returned {"found":true,"topic":"library","information":"The library is open from 8 AM to 10 PM."}
```

### 2. 2. Fees -> December 5

`POST /helpdesk/chat` · expected **200**, got **200** · 1.6s · **PASS** (status)

Request:
```json
{"prompt":"When must I pay fees?"}
```

Response:
```json
{
  "response": "The semester fee payment deadline is December 5."
}
```

Server log:
```
[tool] get_university_information(topic="fees") -> found
[agent] model requested get_university_information({"topic":"fees"})
[agent] tool get_university_information returned {"found":true,"topic":"fees","information":"The semester fee payment deadline is December 5."}
```

### 3. 3. 70% attendance -> below required 75%

`POST /helpdesk/chat` · expected **200**, got **200** · 6.6s · **PASS** (status)

Request:
```json
{"prompt":"Is 70% attendance enough?"}
```

Response:
```json
{
  "response": "The university requires a minimum attendance of 75%. Since 70% is below this requirement, please contact academic administration regarding your status."
}
```

Server log:
```
[tool] get_university_information(topic="attendance") -> found
[agent] model requested get_university_information({"topic":"attendance"})
[agent] tool get_university_information returned {"found":true,"topic":"attendance","information":"Students must maintain a minimum attendance of 75%."}
```

### 4. 4. Two topics -> both retrieved (two tool calls)

`POST /helpdesk/chat` · expected **200**, got **200** · 14.7s · **PASS** (status)

Request:
```json
{"prompt":"When are exams and fees due?"}
```

Response:
```json
{
  "response": "End-term examinations begin on December 15. The semester fee payment deadline is December 5."
}
```

Server log:
```
[tool] get_university_information(topic="examination") -> found
[tool] get_university_information(topic="fees") -> found
[agent] model requested get_university_information({"topic":"examination"})
[agent] model requested get_university_information({"topic":"fees"})
[agent] tool get_university_information returned {"found":true,"topic":"examination","information":"End-term examinations begin on December 15."}
[agent] tool get_university_information returned {"found":true,"topic":"fees","information":"The semester fee payment deadline is December 5."}
```

### 5. 5. Missing info -> not available

`POST /helpdesk/chat` · expected **200**, got **200** · 3.9s · **PASS** (status)

Request:
```json
{"prompt":"What is the hostel Wi-Fi password?"}
```

Response:
```json
{
  "response": "The information about hostel Wi-Fi is not available in the helpdesk records. Please contact the university administration for assistance."
}
```

### 6. 6. Scholarship -> eligible to apply, not guaranteed

`POST /helpdesk/chat` · expected **200**, got **200** · 7.2s · **PASS** (status)

Request:
```json
{"prompt":"Am I guaranteed a scholarship with 9.2 CGPA?"}
```

Response:
```json
{
  "response": "A CGPA above 9 means you are eligible to apply for a merit scholarship, but it is not a guarantee that you will receive it. Please contact the university administration for further details regarding the selection process."
}
```

Server log:
```
[tool] get_university_information(topic="scholarship") -> found
[agent] model requested get_university_information({"topic":"scholarship"})
[agent] tool get_university_information returned {"found":true,"topic":"scholarship","information":"Students with a CGPA above 9 are eligible to apply for a merit scholarship."}
```

### 7. 7. Paraphrase -> library tool call

`POST /helpdesk/chat` · expected **200**, got **200** · 4.5s · **PASS** (status)

Request:
```json
{"prompt":"What time does the library close?"}
```

Response:
```json
{
  "response": "The library is open from 8 AM to 10 PM, so it closes at 10 PM."
}
```

Server log:
```
[tool] get_university_information(topic="library") -> found
[agent] model requested get_university_information({"topic":"library"})
[agent] tool get_university_information returned {"found":true,"topic":"library","information":"The library is open from 8 AM to 10 PM."}
```

### 8. 8. Empty prompt -> 400

`POST /helpdesk/chat` · expected **400**, got **400** · 0.0s · **PASS** (status)

Request:
```json
{"prompt":""}
```

Response:
```json
{
  "error": "A non-empty prompt string is required"
}
```
