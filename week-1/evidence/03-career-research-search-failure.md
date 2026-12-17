# Week 1 / 03 search failure

Recorded 2026-12-17 21:19 IST against the real running server (live Gemini). API keys were supplied as environment variables and are not shown.

### 1. Search failure (server started with an invalid TAVILY_API_KEY) -> 200 with disclosure, no invented data

`POST /career/analyze` · expected **200**, got **200** · 32.4s · **PASS** (status)

Request:
```json
{"targetRole":"Backend Developer","currentSkills":["JavaScript","Node.js","Express","MongoDB"],"experienceLevel":"Fresher","location":"India"}
```

Response:
```json
{
  "response": "1. Current market requirements (from search)\n- Note: The search tool returned an authorization error, so live web data could not be retrieved. The following market requirements are based on standard industry expectations for fresher backend developers in India:\n- Core programming and runtime environment proficiency (Node.js, JavaScript/TypeScript).\n- Experience with web frameworks (Express.js or NestJS).\n- Database knowledge encompassing both NoSQL (MongoDB) and relational databases (SQL / PostgreSQL / MySQL), along with ORMs (Prisma, Mongoose).\n- Understanding of RESTful API design principles and basic authentication/authorization (JWT, OAuth).\n- Version control tools (Git and GitHub) and basic deployment/cloud familiarity (Docker, AWS, or Render/Vercel).\n\n2. Your existing strengths\n- JavaScript and Node.js fundamentals.\n- Express.js framework for building web servers and APIs.\n- MongoDB for NoSQL database management.\n- Fresher status with a foundational MERN/MEVN/Node stack starting point.\n\n3. Skill gaps and priorities (highest priority first)\n- SQL/Relational Databases (PostgreSQL or MySQL) and ORMs, as most enterprise roles require relational data handling alongside MongoDB.\n- TypeScript, which is widely adopted over plain JavaScript in modern backend development.\n- Authentication, Security, and API best practices (JWT, middleware, rate limiting, validation).\n- Containerization and DevOps basics (Docker, Git branching workflows, basic cloud deployment).\n\n4. Learning roadmap (one entry per week, for the number of weeks given)\n- Week 1: TypeScript Integration & Advanced Node.js/Express: Migrate JavaScript patterns to TypeScript, configure strict typing, and build robust error-handling and input validation middleware (using Zod or Joi).\n- Week 2: Relational Databases & ORMs: Learn PostgreSQL, write complex queries, joins, and indexing, and integrate it into a Node.js project using an ORM like Prisma.\n- Week 3: Authentication, Security & Testing: Implement secure JWT authentication, password hashing (bcrypt), role-based access control, and write unit/integration tests using Jest or Supertest.\n- Week 4: Containerization & Deployment: Learn Docker basics (Dockerfile, docker-compose) to containerize your Node.js and PostgreSQL apps, and deploy them to a cloud provider like Render, AWS, or Railway via GitHub CI/CD.\n\n5. Project recommendations (2 or 3 projects that close the gaps)\n- Production-Ready E-Commerce REST API: Rebuild or expand an e-commerce backend using TypeScript, Express, PostgreSQL with Prisma, and MongoDB (hybrid approach), complete with JWT authentication, role-based access control, and comprehensive unit tests.\n- Containerized Microservice/Task Management System: Build a task management backend featuring user authentication, advanced filtering and pagination, containerized using Docker and Docker-Compose, and deployed live with a CI/CD pipeline.\n\n6. Sources\n- (No reliable search URLs were returned due to a search API authorization error; recommendations are based on standard technical requirements for entry-level backend roles in India).\n\nNote: the web search failed or returned no results, so market requirements could not be verified."
}
```

Server log:
```
Response {
  status: 401,
  statusText: 'Unauthorized',
  headers: Headers {
    'content-type': 'application/json',
    date: 'Thu, 17 Dec 2026 15:49:25 GMT',
    'content-security-policy': "default-src 'none'; script-src 'self'; connect-src 'self'; img-src 'self'; style-src 'self';base-uri 'self';form-action 'self'; require-trusted-types-for 'script'; upgrade-insecure-requests;",
    'x-cache': 'Error from cloudfront',
    via: '1.1 4e3b4e4229b38a13a534224f8e2644d0.cloudfront.net (CloudFront)',
    'x-amz-cf-pop': 'ORD58-P10',
    'alt-svc': 'h3=":443"; ma=86400',
    'x-amz-cf-id': 'de0_snkVPES1d0Wx7JPPkC9Nlkx_53KQGj2XpTzQpREJR-fFy1dikw==',
    'content-length': '64'
  },
  body: ReadableStream { locked: false, state: 'readable', supportsBYOB: true },
  bodyUsed: false,
  ok: false,
  redirected: false,
  type: 'basic',
  url: 'https://api.tavily.com/search'
}
Response {
  status: 401,
  statusText: 'Unauthorized',
  headers: Headers {
    'content-type': 'application/json',
    date: 'Thu, 17 Dec 2026 15:49:30 GMT',
    'content-security-policy': "default-src 'none'; script-src 'self'; connect-src 'self'; img-src 'self'; style-src 'self';base-uri 'self';form-action 'self'; require-trusted-types-for 'script'; upgrade-insecure-requests;",
    'x-cache': 'Error from cloudfront',
    via: '1.1 7ee47747c4818585fe9ee49bdf1ecccc.cloudfront.net (CloudFront)',
    'x-amz-cf-pop': 'DEN53-P2',
    'alt-svc': 'h3=":443"; ma=86400',
    'x-amz-cf-id': 'SWPVQwxZ09iUSd0LoiE4BH8bAYYktObYzfkTVr-LTbns0uH6KgLByQ==',
    'content-length': '64'
  },
  body: ReadableStream { locked: false, state: 'readable', supportsBYOB: true },
  bodyUsed: false,
  ok: false,
  redirected: false,
  type: 'basic',
```
