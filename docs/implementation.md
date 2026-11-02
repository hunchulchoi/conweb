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

## Delivered checkpoints — 2026-11-02

Branch: `feat/frontend-mvp`. All app changes are reviewed and committed. User-directed medical content, additional photographs, animation and premium infographics are included. Editable visual source is the React/CSS code and `DESIGN.md`; a separate Figma deliverable was not produced.

| Commit | Delivered result |
| --- | --- |
| `f53cf68` | Detailed design and delivery plan |
| `eda08f2` | Licensed local photographs and subset fonts |
| `ee9266d` | Reviewed React foundation and accessible navigation |
| `47c5974` | Reviewed memory-only inquiry form and validation |
| `022c743` | Completion and route focus fix |
| `057de56` | Reviewed complete responsive MVP |
| `360c6bc` | Reviewed medical content, photos, three premium infographics, motion and visual fixes |

Terra owned the foundation, home integration and medical/infographic work; Luna owned the contact form and validation. Claude independently reviewed the checkpoints and approved the final fixes in `docs/reviews/05-final-signoff.md`. The coordinator reran production browser flows, responsive geometry and Lighthouse. Full evidence and limitations are recorded in `docs/qa.md`.

The frontend implementation is delivered. Firefox could not launch in this environment, and physical devices were not tested; the broader browser-coverage issue CONWEB-21 remains open. Actual inquiry delivery, backend, production policy approval, hosting and domains remain outside this MVP.

Plane's existing 24 issues now include per-item implementation evidence and commit references. Modules 01–05 are completed; module 06 remains in progress for CONWEB-21's unverified browser/device coverage. CONWEB-24 closes with the documentation checkpoint. No arbitrary assignees or delivery dates were added.
