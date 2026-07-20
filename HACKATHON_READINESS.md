# BuckeyeQuest — OpenAI Build Week Judging Readiness

This is the single source of truth for the Education-track submission, live demo, and judge testing. It maps BuckeyeQuest to the four published judging criteria: technological implementation, design, potential impact, and quality of idea.

## Submission status

- **Implemented product evidence:** teacher dashboard, student learning menu, grade-aware content, narrator, classroom assistant, teacher-reviewed differentiation, planner, validated QR class join, in-memory teacher/student handoff, PWA cache, demo reset, and local fallbacks.
- **Still required before submitting:** make the BuckeyeQuest-only repository public, add its URL to Devpost, upload the final public demo video, provide the `/feedback` session ID, and offer either a public deployment or the verified local launch path below.
- **Release gate:** do not claim durable real-time multi-device classroom synchronization, production authentication, FERPA compliance, or official district curriculum certification. The implemented classroom handoff is a local, in-memory demo feature.

## One-sentence pitch

BuckeyeQuest helps a teacher generate and review a grade-aware term plan and daily learning rhythm, then turns student choices into a grounded answer to the question, “Who needs help next?”

## What a judge should see

1. A teacher selects a grade, learning goal, subjects, dates, and classroom controls, then reviews a 41-week, Ohio-aligned planning aid with a Monday–Friday rhythm and lesson details.
2. A student opens the dedicated student experience through the class QR link, enters a name, appears in the teacher roster, and sees only teacher-assigned, grade-level subject missions.
3. The student makes a decision in a reading, math, science, or history journey. Buckeye Narrator reacts to the scenario-specific choice; the learner can also write an alternate path or ask a context-grounded tutor question.
4. The teacher asks, “Who needs help before tomorrow's test?” Buckeye Assistant returns named students, factual evidence, and next actions grounded in the supplied class data.
5. The teacher can review—not automatically apply—an AI recommendation to increase a student's challenge level, alongside suggested next journeys.
6. If the AI service or network is unavailable, the same experience remains playable through deterministic, local fallbacks.

## Judging-criteria evidence

| Criterion | What BuckeyeQuest demonstrates | Where to verify |
| --- | --- | --- |
| Technological implementation | React + TypeScript application; server-side AI proxy; runtime validation; prompt contracts; local fallbacks; validated QR joining; in-memory classroom handoff; local persistence; PWA service worker; teacher-reviewed differentiation. | `src/`, `server.mjs`, `public/sw.js`, and the live demo. |
| Design | Separate teacher and student experiences, resettable seeded demo, grade-aware content, clear classroom actions, and an offline-ready interface. | `/teacher`, `/student`, `/demo`, then **Reset demo**. |
| Potential impact | A teacher can start with a grade-aware, reviewable plan instead of a blank week, then receive an immediate, evidence-based support recommendation instead of manually interpreting individual game results. Student tasks follow a teacher-selected grade, learning goal, schedule, and journey mode. | **AI Term Planner**, **Term Plan Explorer**, **Ask your class anything**, **Roster assignments**, and **AI differentiation**. |
| Quality of idea | Rather than a generic chatbot or quiz, BuckeyeQuest connects classroom planning, interactive student reasoning, narrating consequences, and teacher action in one loop. | Record the end-to-end demo flow below. |

## AI implementation and safety

### Runtime AI

The optional runtime AI uses NVIDIA's OpenAI-compatible endpoint with `nvidia/llama-3.3-nemotron-super-49b-v1.5`. The browser never receives the key; it remains in `.env` and is read only by `server.mjs`.

| Capability | Endpoint | Grounding and guardrails |
| --- | --- | --- |
| Buckeye Narrator | `POST /api/narrator` | Receives only the current scenario, selected choice, consequence, and grade. It asks for two short, age-appropriate story sentences and stores the result in the active game. |
| Classroom assistant | `POST /api/teacher-assistant` | Receives anonymous student labels plus minimal progress fields. It must use supplied data only and return student IDs, evidence, and actions. Names are mapped back in the browser. |
| Differentiation | `POST /api/adaptive-level` | Can suggest one challenge-level increase after a strong result; the teacher approves or keeps the current level. It never changes a grade. |
| Term planner | `POST /api/plan-term` | Receives only the selected grade, dates, subjects, standards/priorities, and teacher goal. It validates returned plan structure and falls back locally. |

### Classroom handoff

- `POST /api/class-plan` publishes the teacher’s demo classroom and validates plans and student records at runtime.
- `POST /api/class-join` creates a server-generated learner record after the teacher has started the classroom.
- `POST /api/student-progress` accepts only a validated, registered learner record and keeps the teacher roster current.
- This data lives only in the local server process for the demo. It is not a production identity system or durable synchronization service.

### Reliability and privacy choices

- Every demo-facing AI capability has a deterministic local fallback for offline use, missing keys, rate limits, or model failures.
- The server limits request bodies and sends security headers.
- The teacher assistant anonymizes student names before an external request. No API key is bundled with the frontend.
- Class codes are join identifiers for this demo, not authentication credentials. BuckeyeQuest must not be presented as production-ready student identity, FERPA, or synchronization infrastructure.
- **Reset demo** restores the known classroom state before a walkthrough or recording.
- Student reading tools offer a larger-text toggle and simpler instructions without exposing teacher-only planning controls.
- The local QR code is for same-device development. Set `VITE_PUBLIC_STUDENT_ORIGIN` before deployment so a phone scan opens the public student route; the dashboard always includes a laptop-friendly **Open student join page** path.
- Ohio alignment is planning support. Teachers review generated plans against district-adopted curriculum before use.

## Codex and GPT-5.6 disclosure

Use this wording in the Devpost description and video only if it is true for the submitted work:

> Codex and GPT-5.6 accelerated BuckeyeQuest's domain model, branching-game implementation, prompt and response contracts, offline/PWA behavior, QR demo flow, reliability fallbacks, and submission documentation. NVIDIA's Llama Nemotron model powers the optional runtime AI features; GPT-5.6 was used during development, not represented as the runtime model.

The submission must include the Codex `/feedback` session ID containing the majority of the core implementation work.

See [DEVPOST_SUBMISSION.md](DEVPOST_SUBMISSION.md) for copy-ready Devpost fields and the final upload checklist.

## Local judge path

### Run the project

```bash
npm install
cp .env.example .env
# Add NVIDIA_API_KEY to .env for live runtime AI. It is optional.
npm run dev
npm run test:smoke
```

- Teacher dashboard: `http://localhost:5173/teacher`
- Student experience: `http://localhost:5174/student`
- Demo entry: `http://localhost:5173/demo`

Without an NVIDIA key, fallback narrator, tutor, planning, and teacher-assistant responses keep the demo functional.

### Resettable demonstration

Use **Reset demo** before each recording or handoff. It restores the seeded classroom, grade-level journeys, standards priorities, and term plan. Then follow the QR join, student choice, and teacher-insight sequence in the recording flow below.

## Under-three-minute recording flow

| Time | Show | Say |
| --- | --- | --- |
| 0:00–0:25 | Teacher setup and planner | Explain the planning problem; show the selected grade, goal, controls, 41-week term plan, and a clickable daily lesson card. |
| 0:25–0:45 | QR link and join | A teacher brings in a learner while the dashboard stays open in its own tab. |
| 0:45–1:25 | Student learning day and one mission | Show the teacher-assigned subject schedule, accessibility tools, a branching choice, and the narrator response. |
| 1:25–1:40 | Student support tools | Point out **Write your own path** and the context-grounded **Journey Tutor**. |
| 1:40–2:10 | Teacher assistant | Ask “Who needs help before tomorrow's test?” Show evidence, students, and next actions. |
| 2:10–2:30 | Teacher control | Show settings, suggested next journeys, and teacher-reviewed differentiation. |
| 2:30–2:42 | Offline/PWA fallback and reset | “The app is local-first and remains usable when the model is unavailable.” |
| 2:42–3:00 | Build story and next step | Explain accurately how Codex and GPT-5.6 accelerated the build, identify NVIDIA as the optional runtime model, and name the Ohio educator pilot. |

## Submission checklist

- [ ] Select **Education** as the Devpost category.
- [ ] Create a clean BuckeyeQuest-only Git repository. Do not publish the unrelated parent repository.
- [ ] Confirm `.env` is ignored and no API key is committed.
- [ ] Add the repository URL and MIT license.
- [ ] Add a public demo URL or preserve the exact local setup path above.
- [ ] Record and upload a public YouTube demo under three minutes.
- [ ] Include a spoken explanation of both Codex and GPT-5.6 usage.
- [ ] Add the majority-core-work `/feedback` session ID.
- [ ] Run `npm run build`, `node --check server.mjs`, and `npm audit --omit=dev --audit-level=high` before submission.
- [ ] Run `npm run test:smoke` to verify classroom publish, QR join, student progress sync, and malformed-request rejection without spending AI requests.
- [ ] Reset the demo, test teacher and student routes, test a fallback response, and verify the QR link one final time.

## Current scope boundaries

BuckeyeQuest intentionally prioritizes a polished seeded classroom demo. The local QR flow and teacher/student progress handoff are implemented in memory for the demo; production authentication, durable multi-user synchronization, teacher authoring, district roster imports, and compliance certification remain out of scope. Do not claim those capabilities in the submission.
