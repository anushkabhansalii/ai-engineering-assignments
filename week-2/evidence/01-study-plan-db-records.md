# Week 2 / 01 MongoDB records after the live run

Synthetic records read directly from MongoDB (database `w2-study-plan-live`) right after the live run.

Users and sessions are not shown (they hold password hashes and session digests). Only one StudyPlan exists: previews and regenerations never wrote, the duplicate confirm reused it, the stale confirm (409) and the model failure (502) wrote nothing.

## `studygoals` (4 documents)

```json
{
  "_id": {
    "$oid": "6b2499ed061384b8fb1a746e"
  },
  "subject": "React",
  "topics": [
    "Hooks",
    "Routing",
    "Redux"
  ],
  "deadline": {
    "$date": "2026-12-22T00:00:00Z"
  },
  "hoursPerDay": 2,
  "proficiency": "Beginner",
  "status": "active",
  "createdAt": {
    "$date": "2026-12-18T02:26:53.913Z"
  },
  "updatedAt": {
    "$date": "2026-12-18T02:27:20.779Z"
  },
  "__v": 0
}
{
  "_id": {
    "$oid": "6b249a14061384b8fb1a748e"
  },
  "subject": "CSS",
  "topics": [
    "Flexbox"
  ],
  "deadline": {
    "$date": "2026-12-18T00:00:00Z"
  },
  "hoursPerDay": 2,
  "proficiency": "Beginner",
  "status": "active",
  "createdAt": {
    "$date": "2026-12-18T02:27:32.553Z"
  },
  "updatedAt": {
    "$date": "2026-12-18T02:27:32.553Z"
  },
  "__v": 0
}
{
  "_id": {
    "$oid": "6b249a1c061384b8fb1a7495"
  },
  "subject": "Old",
  "topics": [
    "x"
  ],
  "deadline": {
    "$date": "2026-12-16T00:00:00Z"
  },
  "hoursPerDay": 1,
  "proficiency": "Beginner",
  "status": "active",
  "createdAt": {
    "$date": "2026-12-18T02:27:40.997Z"
  },
  "updatedAt": {
    "$date": "2026-12-18T02:27:40.997Z"
  },
  "__v": 0
}
{
  "_id": {
    "$oid": "6b249a21061384b8fb1a749c"
  },
  "subject": "Far",
  "topics": [
    "x"
  ],
  "deadline": {
    "$date": "2027-01-17T00:00:00Z"
  },
  "hoursPerDay": 1,
  "proficiency": "Beginner",
  "status": "active",
  "createdAt": {
    "$date": "2026-12-18T02:27:45.009Z"
  },
  "updatedAt": {
    "$date": "2026-12-18T02:27:45.009Z"
  },
  "__v": 0
}
```

Indexes: `[[('_id', 1)], [('owner', 1)]]`

## `studyplans` (1 documents)

```json
{
  "_id": {
    "$oid": "6b2499fc061384b8fb1a747a"
  },
  "goalId": {
    "$oid": "6b2499ed061384b8fb1a746e"
  },
  "title": "AI Study Plan: React",
  "generatedPlan": "StudyPilot AI Study Plan: React\n\nTotal Available Hours: 7.5 hours\nDaily Commitment: 1.5 hours\nDuration: 5 Days\nProficiency Level: Beginner\nGoal: Learn React Hooks, Routing, and Redux\n\nDay 1: React Basics & Introduction to Hooks\nLearning Objectives: Understand React fundamentals, component lifecycle basics, and the useState Hook.\nTime Allocation:\n- 30 minutes: Review core React concepts (components, props, state) and setup environment.\n- 60 minutes: Deep dive into the useState Hook and basic state management.\nPractical Exercise: Build a simple counter app and a toggle dark/light mode component using useState.\nRevision & Self-Assessment: \n- 10-minute recap of state concepts.\n- 5-minute self-assessment: Can I initialize and update state independently?\n\nDay 2: Advanced Hooks (useEffect and Custom Hooks)\nLearning Objectives: Master side effects with useEffect and learn how to create reusable custom hooks.\nTime Allocation:\n- 30 minutes: Study the useEffect Hook, dependency arrays, and cleanup functions.\n- 30 minutes: Understand the concept and creation of Custom Hooks.\n- 30 minutes: Hands-on coding of an API-fetching component.\nPractical Exercise: Create a weather or user-profile fetcher component that handles loading states and data fetching using useEffect.\nRevision & Self-Assessment:\n- 10-minute review of effect dependency rules.\n- 5-minute self-assessment: Do I know when to use a cleanup function?\n\nDay 3: Client-Side Routing (React Router)\nLearning Objectives: Implement multi-page navigation in single-page applications using React Router.\nTime Allocation:\n- 20 minutes: Introduction to React Router setup and BrowserRouter.\n- 40 minutes: Configuring routes, Link navigation, and handling dynamic route parameters (useParams).\n- 30 minutes: Implementing nested routes and useNavigate hook.\nPractical Exercise: Build a multi-page application (Home, About, User Profile with dynamic ID) with a persistent navigation bar.\nRevision & Self-Assessment:\n- 15-minute review of routing components and parameters.\n- 5-minute self-assessment: Can I link between pages and read URL parameters?\n\nDay 4: Introduction to Redux & State Management\nLearning Objectives: Understand global state management, Redux Toolkit, stores, slices, and actions.\nTime Allocation:\n- 30 minutes: Concepts of global state vs local state; Introduction to Redux Toolkit (RTK).\n- 40 minutes: Creating a Redux store, writing slices, and defining reducers and actions.\n- 20 minutes: Connecting Redux to React components using useSelector and useDispatch.\nPractical Exercise: Implement a shopping cart or todo list feature utilizing a centralized Redux store for state management.\nRevision & Self-Assessment:\n- 15-minute review of the Redux data flow cycle.\n- 5-minute self-assessment: Do I understand how to dispatch actions and read state with selectors?\n\nDay 5: Comprehensive Revision, Integration & Final Assessment\nLearning Objectives: Integrate Hooks, Routing, and Redux into a cohesive mini-project and solidify learning.\nTime Allocation:\n- 45 minutes: Full review of Days 1 through 4 concepts (Hooks rules, Router setup, Redux flow).\n- 45 minutes: Final practical challenge—refactoring the previous exercises to work together within a routed, Redux-backed application.\nPractical Exercise: Build a miniature e-commerce app featuring a product catalog, product detail page via routing, and a Redux-powered cart.\nRevision & Self-Assessment:\n- 20-minute final code walkthrough and error-fixing.\n- 10-minute self-assessment quiz: Answer conceptual questions on React lifecycle, hook dependencies, routing configurations, and Redux actions.\n\nMy note: do the useState exercises twice.",
  "source": "ai",
  "previewId": "a4c22c09-fcf0-48cc-bc09-380ec2234eb8",
  "tasks": [],
  "createdAt": {
    "$date": "2026-12-18T02:27:08.169Z"
  },
  "updatedAt": {
    "$date": "2026-12-18T02:27:08.169Z"
  },
  "__v": 0
}
```

Indexes: `[[('_id', 1)], [('owner', 1)], [('owner', 1), ('previewId', 1)]]`
