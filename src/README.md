# BuckeyeQuest source map

Start here when you want to change the app:

- `App.tsx` — app shell, routes, and the remaining dashboard composition.
- `features/student/LearningDay.tsx` — each student’s daily schedule and the clickable AI lesson cards.
- `data.ts` — seeded classroom, grade-specific plans, journeys, and standards-alignment data.
- `api.ts` — browser calls to the protected AI server and local fallbacks.
- `store.ts` — browser persistence, reset behavior, and game-session updates.
- `types.ts` — shared TypeScript data shapes.
- `styles.css` — global visual styles and responsive rules.

The next feature folders to use are `features/teacher/` for teacher dashboard UI and `features/planning/` for term-planner screens. Keep a component next to the feature it serves; keep reusable data and browser logic in the root files above.
