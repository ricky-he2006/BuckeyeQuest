# BuckeyeQuest

BuckeyeQuest is a grade-aware classroom platform that helps teachers generate and review a term plan and daily learning rhythm, then turns student choices in branching reading, math, science, and social-studies journeys into grounded support recommendations.

Built for OpenAI Build Week — Education.

## Run locally

Requirements: Node.js 20+.

```bash
npm ci
npm run dev
```

Run `npm run dev` to open dedicated local demo windows: the teacher dashboard at [http://localhost:5173/teacher](http://localhost:5173/teacher) and the student experience at [http://localhost:5174/student](http://localhost:5174/student). The QR code works from the same computer in local mode; the dashboard also has an **Open student join page** button for a fast laptop demo. The app works without an API key using deterministic fallback responses. To enable live NVIDIA responses, first copy `.env.example` to a new local file named `.env`, then replace the placeholder key:

If local disk space prevents Vite from starting, build once and run the production-style local demo instead. It serves the app and API together at [http://localhost:8787/teacher](http://localhost:8787/teacher); open [http://localhost:8787/student](http://localhost:8787/student) in a second tab for the learner view.

```bash
npm run build
npm run demo:local
```

```bash
cp .env.example .env
```

```env
NVIDIA_API_KEY=your_real_nvidia_key_here
NVIDIA_MODEL=nvidia/llama-3.3-nemotron-super-49b-v1.5
```

Then run `npm run dev`. The `.env` file is ignored by Git. The NVIDIA key is read only by `server.mjs`; it is never sent to the browser bundle. NVIDIA account limits apply directly; local fallback responses keep the demo usable if the provider is unavailable.

For a phone-ready QR code after deployment, set `VITE_PUBLIC_STUDENT_ORIGIN` to the public site origin before building, for example `https://your-demo.example.com`. Do not include `/student` in that value. The QR code then opens the public student join route instead of `localhost`.

Teacher-assistant requests use anonymous labels such as `Student 1` and minimal progress data when calling the external model. The returned recommendation is mapped back to the local roster only in the browser.


## Demo path

1. Open the teacher dashboard and click **Reset demo** to start from the known classroom state.
2. Select **Generate QR code**, then **Open student join page**. It opens the real student join screen with the teacher’s class code.
3. Enter a student name. The learner appears in the teacher roster and receives only the teacher-assigned, grade-level learning day.
4. Open a subject block, start a mission, and make one choice. The narrator response is saved to the active game and the teacher sees the learner move to **In progress**.
5. Return to the teacher dashboard, ask “Who needs help before tomorrow’s test?”, and inspect the grounded recommendation.
6. Use **Reset demo** when you want to restore the exact three-student classroom state.

Run the repeatable server-contract check with:

```bash
npm run test:smoke
```

It verifies teacher classroom publish, QR joining, student progress sync, and malformed-request rejection without making any live AI calls.

## Verify before judging

The repository is designed to be testable with no API key. Before recording or sharing a judge link, run:

```bash
npm run build
node --check server.mjs
npm run test:smoke
npm audit --omit=dev --audit-level=high
```

The included GitHub Actions workflow runs the build, server check, smoke test, and dependency audit on every push and pull request.

Direct routes: `/student`, `/teacher`, and `/demo`.

See [DEMO_SCRIPT.md](DEMO_SCRIPT.md) for the under-three-minute recording plan and presentation checklist.

For an exact click-by-click walkthrough, open [BuckeyeQuest Demo Guide.docx](BUCKEYEQUEST_DEMO_GUIDE.docx).

See [HACKATHON_READINESS.md](HACKATHON_READINESS.md) for the judging-criteria evidence map, AI disclosure language, local judge path, verification commands, and final Devpost checklist.

## Architecture

- Vite + React + TypeScript frontend.
- `src/types.ts` defines validated domain shapes for teachers, students, scenarios, choices, active games, and history.
- `src/store.ts` provides local-first persistence through browser storage.
- `server.mjs` provides server-side AI endpoints plus validated in-memory classroom endpoints for QR joining and student-progress handoff between the local teacher and student windows.
- `public/sw.js` provides a network-first, offline fallback cache for production builds. Development mode deliberately avoids registering the service worker so local changes never appear stale.
- `src/data.ts` contains the seeded classroom, grade-specific curriculum profiles, Ohio-aligned learning priorities, term plans, and grade-filtered journeys.

## Ohio standards alignment

The seeded grade profiles are an MVP alignment layer based on the Ohio Department of Education and Workforce’s official learning-standards content areas: English Language Arts, Mathematics, Science, and Social Studies. The selected grade’s priorities flow through the term plan, daily schedule, AI planner prompt, and journey library. Districts and teachers should review and customize generated plans against their adopted local curriculum before classroom use.

Official reference: [Ohio’s Learning Standards](https://education.ohio.gov/Topics/Learning-in-Ohio/OLS-Graphic-Sections/Learning-Standards).

## Codex and GPT-5.6

Codex was used to design and implement the domain model, branching gameplay, local-first/PWA behavior, AI response contracts, validated QR class join, classroom handoff, demo reset flow, and submission documentation. GPT-5.6 and Codex were used during development; NVIDIA's `llama-3.3-nemotron-super-49b-v1.5` powers the optional runtime narrator and teacher-assistant responses.

## Submission materials

- [DEVPOST_SUBMISSION.md](DEVPOST_SUBMISSION.md) contains polished copy for the Devpost form, the exact final-upload checklist, and the required `/feedback` reminder.
- [HACKATHON_READINESS.md](HACKATHON_READINESS.md) maps the product to the published judging criteria and records scope boundaries.
- [DEMO_SCRIPT.md](DEMO_SCRIPT.md) is the under-three-minute spoken demo script.
- [BUCKEYEQUEST_DEMO_GUIDE.docx](BUCKEYEQUEST_DEMO_GUIDE.docx) is the click-by-click recording guide.

## Scope choices

The demo intentionally prioritizes the AI narrator, teacher assistant, QR join, instant demo reset, grade-filtered subject missions, and offline gameplay. Classroom handoff is intentionally in-memory and demo-only; authentication, durable production synchronization, teacher authoring, speech narration, and leaderboards are deferred.
