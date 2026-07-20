# BuckeyeQuest

**AI-planned learning days that turn student choices into a teacher’s next step.**

BuckeyeQuest is an Education-track project for OpenAI Build Week. It helps elementary teachers turn a grade-level goal into a reviewable term plan and daily learning rhythm, then gives students teacher-assigned interactive missions in reading, math, science, history, and creative lab. As students make branching choices, the teacher receives an evidence-based next step instead of a spreadsheet to interpret.

## The classroom problem

Teachers need support both before class and during class:

1. Before class, they need a workable, grade-appropriate plan they can review and adapt.
2. During class, they need to know which student needs help next—and why.

BuckeyeQuest connects those moments. A teacher selects a grade, learning goal, standards priorities, subjects, and dates. Students see only their teacher-assigned learning day. Their journey choices feed a grounded teacher view with recommendations, supporting evidence, and optional next challenges that the teacher must approve.

## What the demo includes

- A dedicated **teacher dashboard** with grade controls, Ohio-aligned planning priorities, a full-term planner, lesson details, roster assignments, and a grounded “Ask your class” assistant.
- A dedicated **student experience** with only teacher-assigned, grade-level subject missions, simple directions, larger text, branching scenarios, and saved progress.
- A **QR/class-code join flow** that puts a learner into the teacher’s local roster for the demo.
- **Buckeye Narrator**, which reacts to a learner’s scenario-specific choice in age-appropriate language.
- A **Journey Tutor** and “Write your own path” moment tied to the student’s current scenario and teacher goal.
- Teacher-reviewed **AI differentiation**: BuckeyeQuest can suggest a stretch level after strong evidence, but it never changes a student’s grade or level without teacher approval.
- Local-first persistence, an installable production PWA, deterministic AI fallbacks, and **Reset demo** for a reliable walkthrough.

## Run locally

**Requirements:** Node.js 20+.

```bash
git clone https://github.com/ricky-he2006/BuckeyeQuest.git
cd BuckeyeQuest
npm ci
npm run dev
```

Open these separate local experiences:

- Teacher: [http://localhost:5173/teacher](http://localhost:5173/teacher)
- Student: [http://localhost:5174/student](http://localhost:5174/student)
- Demo entry: [http://localhost:5173/demo](http://localhost:5173/demo)

Open the teacher dashboard first. It publishes the local classroom; then use **Student view** or the QR/class-code join link to open the learner experience in another tab.

### Live AI is optional

BuckeyeQuest works without an API key: deterministic local fallbacks keep the planner, narrator, tutor, differentiation, and teacher insight paths functional for demo and judging.

To enable live NVIDIA responses, copy the provided template and add your own key locally:

```bash
cp .env.example .env
```

```env
NVIDIA_API_KEY=your_real_nvidia_key_here
NVIDIA_MODEL=nvidia/llama-3.3-nemotron-super-49b-v1.5
```

Restart `npm run dev` after changing `.env`. The real `.env` file is ignored by Git and read only by `server.mjs`; it is never included in the browser bundle.

### Disk-safe local demo mode

If a development server cannot start because disk space is low, build once and serve the production-style local demo instead:

```bash
npm run build
npm run demo:local
```

Then open [http://localhost:8787/teacher](http://localhost:8787/teacher) and [http://localhost:8787/student](http://localhost:8787/student) in separate tabs.

## Judge/demo path

1. Open `/teacher` and select **Reset demo**.
2. Show the grade, teacher goal, planner, weekly units, and a lesson card.
3. Generate a QR code or select **Student view**, then join as a learner.
4. In the student tab, choose a teacher-assigned subject mission and make one branching choice.
5. Show Buckeye Narrator’s response and the saved learning path.
6. Return to the teacher dashboard and ask: **“Who needs help before tomorrow’s test?”**
7. Show the cited students, evidence, next actions, and teacher-reviewed differentiation.

The seeded fictional classroom and all grade-specific journeys live in [`src/data.ts`](src/data.ts). Use **Reset demo** before a recording or judging walkthrough to restore the known starting state.

## Verify the project

These commands require no live AI calls:

```bash
npm run build
node --check server.mjs
npm run test:smoke
npm audit --omit=dev --audit-level=high
```

`npm run test:smoke` verifies classroom publishing, class joining, student-progress synchronization, and malformed-request rejection. The included GitHub Actions workflow runs these same checks on pushes and pull requests.

## Architecture and safety

- **Frontend:** React, TypeScript, and Vite.
- **Local data:** `src/data.ts` provides seeded fictional students, grade profiles, Ohio-aligned planning priorities, term plans, and missions. `src/store.ts` persists local progress and reset behavior.
- **Server:** `server.mjs` validates classroom records and keeps the API key on the local server. It handles narrator, tutor, planner, differentiation, teacher-assistant, class-join, and progress-handoff endpoints.
- **PWA:** `public/sw.js` uses a network-first offline fallback in production. Development mode does not register the service worker, preventing stale local builds during development.
- **Privacy:** teacher-assistant requests use anonymous student labels and minimal progress information; the browser maps those labels back to its local roster. Class codes are demo join identifiers, not authentication credentials.

The Ohio alignment is planning support based on the Ohio Department of Education and Workforce’s content areas. Teachers and districts must review generated plans against their adopted local curriculum; BuckeyeQuest does not claim official certification or production student-record compliance.

## How Codex and GPT-5.6 were used

This project was built with **Codex using GPT-5.6** throughout the OpenAI Build Week implementation. Codex and GPT-5.6 accelerated these concrete parts of the work:

1. **Product and domain design:** shaping the teacher, student, scenario, choice, active-game, and history models so one teacher plan can drive grade-appropriate student missions.
2. **Branching gameplay:** implementing scenario paths, scoring, saved artifacts, narrator replay, journey selection, and per-student progress.
3. **AI contracts and guardrails:** designing the server-side prompt/response contracts, runtime validation, grounded teacher-assistant outputs, anonymous student labels, and deterministic fallbacks.
4. **Classroom reliability:** building the QR/class-code handoff, local persistence, resettable demo state, PWA/offline behavior, and a smoke test for the teacher-to-student loop.
5. **Quality and submission preparation:** improving the component structure, producing the GitHub Actions verification workflow, checking security boundaries, and writing this judge-ready README.

The major human product decisions were to keep the teacher in control, avoid claims of production student-data infrastructure, make each student’s work grade-aware, and ensure the core demo remains usable when a model is unavailable.

**Runtime-model disclosure:** NVIDIA’s `llama-3.3-nemotron-super-49b-v1.5` powers the optional live narrator, tutor, planner, differentiation, and teacher-assistant calls. GPT-5.6 was used to build and refine BuckeyeQuest with Codex; it is not represented as the runtime model.

## Scope boundaries

BuckeyeQuest is a polished local classroom demo. It does **not** claim production authentication, durable multi-device synchronization, FERPA certification, district roster imports, official Ohio curriculum certification, or automatic teacher decision-making.

## License

Released under the [MIT License](LICENSE).
