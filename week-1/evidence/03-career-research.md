# Week 1 / 03 Career Research (Tavily): live evidence

Recorded 2026-12-17 21:14 IST against the real running server (live Gemini and Tavily). API keys were supplied as environment variables and are not shown.

### 1. 1. Frontend role with React skills -> frontend roadmap

`POST /career/analyze` · expected **200**, got **200** · 19.2s · **PASS** (status)

Request:
```json
{"targetRole":"Frontend Developer","currentSkills":["HTML","CSS","JavaScript","React"],"experienceLevel":"Fresher","location":"Bangalore, India"}
```

Response:
```json
{
  "response": "1. Current market requirements (from search)\n- Proficiency in React.js and modern JavaScript (ES6+, asynchronous programming, closures, DOM manipulation).\n- Growing demand for TypeScript alongside React for type safety and component structuring.\n- Integration of REST APIs, handling asynchronous calls, and error handling.\n- Version control and collaboration using Git/GitHub.\n- Core foundations in semantic HTML5, responsive CSS layouts (Flexbox and Grid).\n- Basic understanding of debugging, testing, and web performance optimization.\n\n2. Your existing strengths\n- HTML and CSS for building layouts and styling web pages.\n- JavaScript foundations for logic and interactivity.\n- React library knowledge for component-based UI development.\n\n3. Skill gaps and priorities (highest priority first)\n- TypeScript: Essential addition to React for typing props, states, and API responses.\n- REST API Integration & Asynchronous Handling: Fetching data, managing loading/error states, and connecting frontend to backend endpoints.\n- Git and GitHub Workflow: Version control, branching strategies, and maintaining a clean professional repository profile.\n- Responsive Design & Debugging: Ensuring cross-browser compatibility and using browser developer tools to troubleshoot errors.\n\n4. Learning roadmap (one entry per week, for the number of weeks given)\n- Week 1: TypeScript Fundamentals & Integration with React (Types, interfaces, typing component props, and state with TypeScript).\n- Week 2: REST API Integration & Async Operations (Using Fetch API / Axios, handling loading/error states, and rendering dynamic data in React).\n- Week 3: Git/GitHub Workflow & Code Quality (Branching, merging, pull requests, handling merge conflicts, and code linting/formatting).\n- Week 4: Responsive Design, Debugging & Performance Polish (CSS Grid/Flexbox fine-tuning, browser DevTools debugging, and optimizing web responsiveness).\n\n5. Project recommendations (2 or 3 projects that close the gaps)\n- Project 1 (TypeScript + REST API Dashboard): Build a weather or crypto dashboard using React and TypeScript that fetches live data from a public REST API, featuring search filters, loading spinners, and error boundaries.\n- Project 2 (Responsive E-Commerce Storefront): Develop a fully responsive product catalog with a shopping cart, implementing advanced CSS Grid/Flexbox layouts and storing user cart state locally.\n\n6. Sources\n- https://www.instagram.com/reel/DbZnugnPPoW\n- https://jobs.dailypharmajobs.in/razorpay-recruitment-2026-frontend-engineer-bangalore\n- https://www.bestkaam.com/frontend-developer-jobs-in-bangalore\n- https://www.greatfrontend.com/blog/frontend-developer-jobs-in-bangalore\n- https://devhives.in/blog/study-tips/skills-required-front-end-developer-fresher-india-10-week"
}
```

Server log:
```
[agent] model requested tavily_search({"query":"Frontend Developer fresher job requirements Bangalore 2025 2026 skills"})
[agent] tool tavily_search returned {"query":"Frontend Developer fresher job requirements Bangalore 2025 2026 skills","follow_up_questions":null,"answer":null,"images":[],"results":[{"url":"https://www.instagram.com/reel/DbZnugnPPoW","t
[career] searches=1 successful=1 removedUrls=0
```

### 2. 2. Backend role with Node.js skills -> backend roadmap

`POST /career/analyze` · expected **200**, got **200** · 12.2s · **PASS** (status)

Request:
```json
{"targetRole":"Backend Developer","currentSkills":["JavaScript","Node.js","Express","MongoDB"],"experienceLevel":"Fresher","location":"India"}
```

Response:
```json
{
  "response": "1. Current market requirements (from search)\n- Proficiency in a core backend runtime/language such as Node.js with Express or NestJS.\n- Database competency spanning both NoSQL (MongoDB) and relational databases (SQL / PostgreSQL / MySQL).\n- RESTful API design principles, authentication, authorization, and input validation.\n- Version control using Git and collaboration workflows on GitHub.\n- Containerization and deployment basics (Docker, basic cloud exposure like AWS EC2/S3 or Linux environment management).\n\n2. Your existing strengths\n- JavaScript language fundamentals.\n- Server-side development using Node.js and Express.\n- NoSQL database management with MongoDB.\n\n3. Skill gaps and priorities (highest priority first)\n- Relational Databases (SQL / PostgreSQL): Critical gap since most production architectures require structured data management alongside NoSQL.\n- Authentication, Authorization & Security: Implementing JWT, hashing passwords with bcrypt, and securing API endpoints.\n- Containerization & Deployment: Using Docker to package applications and deploying them to a cloud or free-tier hosting provider.\n- Version Control & Collaboration: Transitioning from casual Git usage to standard branching workflows on GitHub.\n\n4. Learning roadmap (one entry per week, for the number of weeks given)\n- Week 1: Relational Databases & SQL (PostgreSQL setup, schema design, primary/foreign keys, and writing basic-to-intermediate SQL queries integrated with Node.js via Prisma or pg).\n- Week 2: Advanced Express & API Security (Implementing JWT authentication, role-based authorization, request validation using Zod or Joi, and error-handling middleware).\n- Week 3: Testing & Code Quality (Writing unit and integration tests for Express routes using Jest and Supertest).\n- Week 4: Dockerization & Deployment (Writing Dockerfiles and docker-compose configurations, connecting Node.js with MongoDB and PostgreSQL in containers, and deploying to a cloud host).\n\n5. Project recommendations (2 or 3 projects that close the gaps)\n- Secure E-Commerce REST API: A backend service built with Node.js, Express, MongoDB (for product catalogs), and PostgreSQL (for user accounts, orders, and transactional data), featuring JWT authentication and Zod validation.\n- Containerized Task Management Microservice: A backend API containerized using Docker and Docker Compose, featuring automated unit testing with Jest/Supertest and a complete multi-container setup (Node.js + PostgreSQL + MongoDB).\n\n6. Sources\n- https://internshala.com/jobs/it-backend-developer-fresher-jobs\n- https://insideedge.club/roadmaps/backend-developer\n- https://www.cloudvyn.com/jobs/backend-developer\n- https://myinternships.in/explore/backend-developer-jobs-for-freshers\n- https://jobion.in/career-guide/backend-developer-fresher"
}
```

Server log:
```
[agent] model requested tavily_search({"query":"Backend Developer fresher job requirements India 2026 skills"})
[agent] tool tavily_search returned {"query":"Backend Developer fresher job requirements India 2026 skills","follow_up_questions":null,"answer":null,"images":[],"results":[{"url":"https://internshala.com/jobs/it-backend-developer-freshe
[career] searches=1 successful=1 removedUrls=0
```

### 3. 3. AI Engineer with no AI skills -> beginner-friendly plan (empty array allowed)

`POST /career/analyze` · expected **200**, got **200** · 16.8s · **PASS** (status)

Request:
```json
{"targetRole":"AI Engineer","currentSkills":[],"experienceLevel":"Fresher","location":"India"}
```

Response:
```json
{
  "response": "1. Current market requirements (from search)\n- Python proficiency: Ability to write, test, and debug Python code comfortably.\n- Application-layer Generative AI: Familiarity with Large Language Models (LLMs), prompt engineering, and utilizing foundational models (e.g., OpenAI, Llama).\n- RAG (Retrieval-Augmented Generation) & Frameworks: Basic exposure to RAG workflows (data ingestion, embeddings) and orchestrating frameworks like LangChain or LangGraph.\n- Backend & API exposure: Building and testing simple REST APIs using frameworks like FastAPI or Flask.\n- Version control: Fundamental knowledge of Git and collaborative repository workflows.\n\n2. Your existing strengths\n- Fresh perspective and readiness to build an entry-level portfolio tailored specifically to modern application-layer AI engineering demands.\n\n3. Skill gaps and priorities (highest priority first)\n- Priority 1: Python programming fundamentals and clean script execution.\n- Priority 2: Generative AI concepts, prompt engineering, and API integration with foundational models.\n- Priority 3: Retrieval-Augmented Generation (RAG) pipelines, basic embeddings, and working with LangChain or similar frameworks.\n- Priority 4: Creating a simple REST API wrapper (FastAPI) and pushing code to GitHub.\n\n4. Learning roadmap (one entry per week, for the number of weeks given)\n- Week 1: Python Essentials & Git. Learn basic syntax, data structures (lists, dicts, functions), error handling, and Git commands for version control (commit, push, pull).\n- Week 2: LLM APIs & Prompt Engineering. Learn how to interact with LLM providers programmatically using Python requests/SDKs, craft structured prompts, and manage API keys securely.\n- Week 3: RAG Fundamentals & LangChain. Understand vector embeddings, text chunking, and build a simple document question-answering pipeline using LangChain.\n- Week 4: FastAPI Integration & Project Wrap-up. Wrap your RAG script into a lightweight FastAPI endpoint, document your work in a README, and publish the repository to GitHub.\n\n5. Project recommendations (2 or 3 projects that close the gaps)\n- Project 1: CLI Personal Document Assistant. A Python script that takes a local text document, creates chunks and embeddings, and lets a user query it using an LLM API.\n- Project 2: FastAPI-powered Q&A Microservice. Take the RAG logic from Project 1 and expose it via a FastAPI endpoint where users can send a JSON payload and receive an AI-generated answer.\n\n6. Sources\n- https://www.glassdoor.co.in/Job/india-entry-level-artificial-intelligence-engineer-jobs-SRCH_IL.0,5_IN115_KO6,50.htm\n- https://www.linkedin.com/jobs/view/4344274973\n- https://uncodemy.com/blog/what-companies-actually-hire-for-entry-level-ai-roles\n- https://faceprep.in/article/ai-engineer-vs-data-scientist-vs-ml-engineer-indian-fresher-2026\n- https://www.360digitaltransformation.com/blogs/guides/ai-engineer-roadmap-2026-7-steps-to-land-your-first-role-in-india"
}
```

Server log:
```
[agent] model requested tavily_search({"query":"AI Engineer junior entry level job requirements India 2026"})
[agent] tool tavily_search returned {"query":"AI Engineer junior entry level job requirements India 2026","follow_up_questions":null,"answer":null,"images":[],"results":[{"url":"https://www.glassdoor.co.in/Job/india-entry-level-artifici
[career] searches=1 successful=1 removedUrls=0
```

### 4. 4. Different location -> location-relevant research

`POST /career/analyze` · expected **200**, got **200** · 17.3s · **PASS** (status)

Request:
```json
{"targetRole":"Backend Developer","currentSkills":["Java","Spring Boot"],"experienceLevel":"1 year","location":"Berlin, Germany"}
```

Response:
```json
{
  "response": "1. Current market requirements (from search)\n- Core Tech Stack: Java (versions 17–21), Spring Boot, and relational databases (PostgreSQL, SQL).\n- API & Architecture: REST API design, OpenAPI/Swagger specifications, and exposure to architectural patterns like Domain-Driven Design (DDD) or Hexagonal Architecture.\n- Testing & Quality: Strong emphasis on automated software tests, including unit and integration tests using JUnit, and Test-Driven Development (TDD).\n- DevOps & Tools: Basic understanding of containerization and orchestration tools (Docker, Kubernetes/OpenShift), build tools like Apache Maven, and CI/CD pipelines (GitLab CI).\n\n2. Your existing strengths\n- Programming Language: Java (foundational knowledge matching market requirements).\n- Framework: Spring Boot (core framework used extensively across Berlin backend roles).\n- Experience Level: 1 year of professional or hands-on practice, providing a basis to expand into production-grade infrastructure and testing tools.\n\n3. Skill gaps and priorities (highest priority first)\n- Testing & Quality Assurance: Writing structured unit and integration tests (JUnit, Mockito) and practicing TDD.\n- Relational Databases & ORM: Integrating PostgreSQL with Spring Data JPA/Hibernate and managing schema migrations.\n- API Design & Documentation: Designing robust RESTful endpoints and documenting them using OpenAPI/Swagger.\n- Containerization Basics: Introduction to Docker for packaging and running Java applications locally.\n\n4. Learning roadmap (one entry per week, for the number of weeks given)\n- Week 1: Advanced Spring Boot & Database Integration – Focus on Spring Data JPA, connecting a PostgreSQL database, managing entity relationships, and handling database migrations (Flyway or Liquibase).\n- Week 2: Robust Testing Practices – Learn advanced unit and integration testing in Spring Boot using JUnit 5, Mockito, and Testcontainers to spin up real PostgreSQL instances for tests.\n- Week 3: REST API Design & Documentation – Master best practices for building RESTful services, error handling, security basics (JWT), and automated API documentation with OpenAPI/Swagger.\n- Week 4: Containerization & Deployment Readiness – Learn Docker fundamentals to containerize your Spring Boot application, write a `Dockerfile`, and use `docker-compose` to run the app alongside a PostgreSQL database.\n\n5. Project recommendations (2 or 3 projects that close the gaps)\n- Project 1: Inventory or E-Commerce REST API – Build a backend service using Java, Spring Boot, and PostgreSQL. Implement proper error handling, DTO mapping, and full API documentation using OpenAPI/Swagger.\n- Project 2: Fully Tested Microservice with Docker – Take a Spring Boot service, write comprehensive unit and integration tests using JUnit 5 and Mockito, and containerize the entire stack (app + database) using Docker and `docker-compose`.\n\n6. Sources\n- https://www.stepstone.de/jobs/java-spring-developer/in-berlin\n- https://www.9am.works/jobs/senior-backend-developer-java-spring-boot-job_nexus-webconia_55879\n- https://www.freelancermap.de/projekt/senior-backend-developer-java-spring-boot-5-monate-remote-start-januar-2026"
}
```

Server log:
```
[agent] model requested tavily_search({"query":"backend developer job requirements berlin 2026 java spring boot"})
[agent] tool tavily_search returned {"query":"backend developer job requirements berlin 2026 java spring boot","follow_up_questions":null,"answer":null,"images":[],"results":[{"url":"https://www.stepstone.de/jobs/java-spring-developer/i
[career] searches=1 successful=1 removedUrls=0
```

### 5. 5. Missing target role -> 400

`POST /career/analyze` · expected **400**, got **400** · 0.0s · **PASS** (status)

Request:
```json
{"currentSkills":["JavaScript"],"experienceLevel":"Fresher","location":"India"}
```

Response:
```json
{
  "error": "Invalid request",
  "details": [
    "targetRole is required and must be a non-empty string."
  ]
}
```

### 6. 6. currentSkills not an array -> 400

`POST /career/analyze` · expected **400**, got **400** · 0.0s · **PASS** (status)

Request:
```json
{"targetRole":"Backend Developer","currentSkills":"JavaScript","experienceLevel":"Fresher","location":"India"}
```

Response:
```json
{
  "error": "Invalid request",
  "details": [
    "currentSkills is required and must be an array of strings (it may be empty)."
  ]
}
```

### 7. 7. Bonus: weeksAvailable adapts the roadmap

`POST /career/analyze` · expected **200**, got **200** · 30.1s · **PASS** (status)

Request:
```json
{"targetRole":"Data Analyst","currentSkills":["Excel","SQL"],"experienceLevel":"Fresher","location":"Pune, India","weeksAvailable":8}
```

Response:
```json
{
  "response": "1. Current market requirements (from search)\n- Core technical foundation required for entry-level Data Analysts in Pune centers around Microsoft Excel (Pivot tables, VLOOKUP, data cleaning) and intermediate-to-advanced SQL (joins, aggregations, query optimization).\n- Business Intelligence and visualization tools (Power BI with DAX basics or Tableau) command a major premium and are vital for moving past basic MIS/reporting roles into higher-paying analyst tracks (₹4.5–6.5 LPA).\n- Python (specifically pandas and basic EDA/scripting) and basic statistics/hypothesis testing are increasingly expected for data-adjacent or product analytics roles.\n- Employers value domain-specific portfolio projects (e.g., retail, BFSI, healthcare) rather than generic datasets, alongside strong stakeholder communication and data cleaning skills.\n\n2. Your existing strengths\n- Baseline proficiency in Microsoft Excel.\n- Foundational understanding and query-writing capability in SQL.\n\n3. Skill gaps and priorities (highest priority first)\n- Priority 1: Advanced SQL & Data Modeling (complex joins, CTEs, window functions, and handling messy data).\n- Priority 2: Data Visualization & BI Tools (Power BI or Tableau dashboards, DAX measures, and dashboard storytelling).\n- Priority 3: Python Fundamentals & Data Analysis Libraries (Pandas, NumPy, and basic exploratory data analysis).\n- Priority 4: Applied Business Statistics (descriptive stats, basic hypothesis testing).\n\n4. Learning roadmap (one entry per week, for 8 weeks)\n- Week 1: Advanced SQL – Complex Joins, Subqueries, and CTEs (Common Table Expressions).\n- Week 2: Advanced SQL – Window Functions, Performance Tuning, and Data Cleaning Queries.\n- Week 3: Data Visualization Tools – Power BI / Tableau Interface, Data Connecting, and Basic Cleaning.\n- Week 4: Power BI / Tableau – Advanced Calculations (DAX measures/calculated fields) and Interactive Dashboard Building.\n- Week 5: Python Fundamentals – Syntax, Data Structures, Control Flow, and Functions for Data Analysis.\n- Week 6: Python for Data Analysis – Pandas, NumPy, Data Wrangling, and Exploratory Data Analysis (EDA).\n- Week 7: Applied Statistics & Business Metrics – Descriptive Statistics, KPIs, and Basic Hypothesis Testing.\n- Week 8: Portfolio Integration & Interview Prep – Translating technical outputs into business insights and preparing mock case studies.\n\n5. Project recommendations\n- Retail Sales & Inventory Performance Dashboard: Build an interactive Power BI or Tableau dashboard connected to an SQL database containing mock retail store data, featuring advanced DAX measures to track monthly sales trends, profit margins, and low-stock alerts.\n- Customer Churn & Business Metric Analysis (Python): Use Python (Pandas/Seaborn) to perform exploratory data analysis and clean a banking/BFSI dataset, uncovering key churn drivers and presenting findings via a clean, structured report.\n\n6. Sources\n- https://www.cybersuccess.biz/entry-level-data-analyst-job\n- https://dev.to/rohit_cs_730b68ec18a76a55/entry-level-data-analyst-jobs-in-pune-2026-roles-skills-and-salary-expectations-2pjp\n- https://www.placement-officer.com/2026/08/mhtechin-data-analyst-off-campus-hiring.html\n- https://www.youtube.com/watch?v=G4hbQVhIbq8\n- https://www.placement-officer.com/2026/06/barclays-data-analyst-recruitment-2026.html"
}
```

Server log:
```
[agent] model requested tavily_search({"query":"Data Analyst fresher job requirements Pune 2026 skills"})
[agent] tool tavily_search returned {"query":"Data Analyst fresher job requirements Pune 2026 skills","follow_up_questions":null,"answer":null,"images":[],"results":[{"url":"https://www.cybersuccess.biz/entry-level-data-analyst-job","ti
[career] searches=1 successful=1 removedUrls=0
```
