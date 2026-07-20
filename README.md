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