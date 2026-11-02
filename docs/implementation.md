# CONWEB MVP implementation checkpoints

Approved scope: `DESIGN.md`. Frontend only; no inquiry transmission or persistent storage.

User requested Terra and Luna implementers, Claude review, and commits at meaningful checkpoints. Coordinator owns git commits and integration acceptance. Agents must not commit each other's files or push.

| Checkpoint | Owner | Evidence before commit |
| --- | --- | --- |
| 0. Design and scope baseline | Coordinator | DESIGN.md and exclusions recorded |
| 1. Vite/React/TypeScript foundation, tokens, shared navigation, content contract | Terra | Build/typecheck and navigation tests; Claude spec then quality review |
| 2. Contact form, pure validation, demo completion, memory-only state | Luna | Meaningful boundary and user-flow tests; Claude spec then quality review |
| 3. Complete editorial home page, program/review interactions, policies, responsive integration | Terra | Build/tests and desktop/mobile browser checks; Claude spec then quality review |
| 4. Review fixes, accessibility/performance checks, documentation and handover | Assigned implementer | Regression evidence, final Claude approval, clean git status |

Technical baseline: Vite + React + TypeScript + React Router + CSS custom properties. Vitest/Testing Library for meaningful behavior checks; browser QA for actual layouts and user flows. Prefer local licensed assets and document sources.

Expected interaction contract: program CTA changes selected program without erasing other form inputs; policy round trip preserves form state in memory, refresh resets; menu restores focus; demo completion explicitly says no actual consultation was received. No API, mail, analytics, localStorage, sessionStorage, form action, or query-string submission of inquiry inputs.

Agent receipts and review findings are checked against filesystem and verification output. Reports live in `docs/reviews/`. Actual verification results, commit SHAs, and unresolved limitations will be recorded in `README.md` or the final report.
