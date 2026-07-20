# BuckeyeQuest — Devpost Submission Pack

Use this document to complete the OpenAI Build Week submission accurately. The governing rules are at [openai.devpost.com/rules](https://openai.devpost.com/rules).

## Category

**Education**

## Tagline

**AI-planned learning days that turn student choices into a teacher’s next step.**

## Short description

BuckeyeQuest helps elementary teachers plan a grade-aware learning day, gives students teacher-assigned interactive missions, and turns their choices into grounded support recommendations. Teachers remain in control: they review plans, set goals, and approve suggested challenge-level changes.

## Full project description

Teachers need two kinds of support: help turning a grade-level goal into a workable day, and help understanding what to do next when students make different choices. BuckeyeQuest connects both moments.

The teacher starts with a grade, Ohio-aligned learning priorities, subjects, dates, and a specific learning goal. BuckeyeQuest produces a reviewable full-term plan with a different Monday–Friday rhythm and lesson-level details. The teacher can adjust the plan, choose guided or free-choice journeys, control hints, and assign each learner’s grade.

Students join through a class QR link and see only their teacher-assigned, grade-level learning day. They choose among reading, math, science, history, and creative missions instead of being dropped into a generic game list. In a branching mission, Buckeye Narrator reacts to the learner’s exact choice; students can also write an alternate path or ask a journey tutor for context-grounded help.

Back on the teacher dashboard, Buckeye Assistant answers questions such as “Who needs help before tomorrow’s test?” with actual evidence from the supplied class progress and recommended next actions. BuckeyeQuest can suggest a higher challenge level after strong performance, but the teacher must review and approve it.

The app is local-first and remains playable when an AI provider or the network is unavailable. The browser never receives an API key, student names are anonymized before teacher-assistant requests, and deterministic fallbacks preserve the demo loop.

## How it was built with Codex and GPT-5.6

Codex and GPT-5.6 accelerated the domain model, grade-aware data design, branching-game implementation, server-side prompt and response contracts, local-first/PWA behavior, QR classroom handoff, reliability fallbacks, test coverage, and submission documentation. Major design decisions included keeping the AI prompts grounded in supplied classroom data, making teacher review mandatory for differentiation changes, and preserving an offline-capable experience.

NVIDIA Llama 3.3 Nemotron Super 49B v1.5 powers the optional live runtime AI. GPT-5.6 was used during development and is not represented as the runtime model.

## Built with

- React
- TypeScript
- Vite
- Node.js
- NVIDIA NIM / Llama 3.3 Nemotron Super 49B v1.5
- Service Worker / PWA APIs
- QR code generation

## Judge testing path

```bash
npm ci
npm run dev
```

Open the teacher at `http://localhost:5173/teacher`, then use **Student view** to open the learner experience in a separate tab. An NVIDIA API key is optional; `.env.example` explains how to enable live AI, and all core flows retain deterministic local fallbacks without one.

Run `npm run test:smoke` to verify the teacher/student handoff without live AI calls.

## Final Devpost checklist

- [ ] Select **Education**.
- [ ] Add the public BuckeyeQuest GitHub URL.
- [ ] Confirm the repository has the MIT license and no `.env` file or API key.
- [ ] Upload a public YouTube video under three minutes.
- [ ] In the video audio, explain what BuckeyeQuest does and how Codex and GPT-5.6 were used.
- [ ] Do not use unlicensed music, images, or third-party marks in the video.
- [ ] Paste the `/feedback` session ID for the core implementation thread: **[PASTE SESSION ID HERE]**.
- [ ] Add a public deployment URL if one is available; otherwise use the reproducible local judge path above.
- [ ] Keep claims accurate: this is a local, in-memory classroom demo—not production authentication, durable multi-device synchronization, FERPA certification, or official district curriculum certification.
