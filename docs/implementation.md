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
| `3ce1c6c` | Final medical MVP verification record and Plane progress |
| `9803f6c` | Reviewed horizontal reviews and restrained infographic line icons |

Terra owned the foundation, home integration and medical/infographic work; Luna owned the contact form and validation. Claude independently reviewed the checkpoints and approved the final fixes in `docs/reviews/05-final-signoff.md`. The coordinator reran production browser flows, responsive geometry and Lighthouse. Full evidence and limitations are recorded in `docs/qa.md`.

The frontend implementation is delivered. Firefox could not launch in this environment, and physical devices were not tested; the broader browser-coverage issue CONWEB-21 remains open. Actual inquiry delivery, backend, production policy approval, hosting and domains remain outside this MVP.

Plane's existing 24 issues now include per-item implementation evidence and commit references. Modules 01–05 are completed; module 06 remains in progress for CONWEB-21's unverified browser/device coverage. CONWEB-24 closes with the documentation checkpoint. No arbitrary assignees or delivery dates were added.

## Follow-up: scrollable reviews and restrained icons

User-directed scope is tracked in CONWEB-25 and CONWEB-26 under module 04. Luna implemented a native horizontal review track, measured edge controls, keyboard navigation, visible-range announcements and print fallback. Terra added thirteen local Solar Linear icons, preserved responsive number/icon/text grids and refined Korean paragraph wrapping. Icon attribution records the actual CC BY 4.0 artwork license.

Root verification: 35 tests across 4 files, production build and a 7-width Chromium scroll/layout matrix passed. Claude's boundary-focus finding was fixed by Luna with regression coverage and actual browser verification. Existing inquiry transmission/storage restrictions are unchanged. Final evidence is in `docs/qa.md`; Claude's follow-up review is recorded separately from the original medical-content signoff.

Claude approved the follow-up commit in `docs/reviews/06-scroll-icons.md`, with Chrome/WebKit checks and a non-blocking note about the desktop visible-range counter. CONWEB-25·26 close with the reviewed follow-up commit; the existing Firefox/physical-device coverage limitation remains in CONWEB-21.

## Follow-up: scroll choreography

CONWEB-27 tracks the user's request for scroll animation. Terra replaced the original Home-only reveal effect with a scoped controller for text, rows, cards, photographs, infographic items/connectors and the inquiry section. Luna added seven lifecycle/accessibility regression cases; the full suite has 42 passing tests across five files. Content is visible without IO/WAAPI support, and focus, live reduced-motion settings, print and teardown cancel active animation. Native scroll and the inquiry/review interaction contracts are preserved.

Root measured a 2px desktop review-track overflow during the original 20px reveal. Terra limited review movement to 14px within the track's existing padding. The final static build is approximately 73.68kB gzip JavaScript, with no new dependencies or UI copy changes.

Claude approved this checkpoint in `docs/reviews/07-scroll-motion.md` after independent Chrome/WebKit checks. The non-blocking one-frame entry blink on large scroll jumps is preserved as a follow-up note. CONWEB-27 closes with this reviewed commit; CONWEB-21 remains the browser/physical-device coverage item.

## Follow-up: trust content and opening case studies

CONWEB-30–32 add four clearly labeled demo metrics, an illustrative consultant profile with a licensed local portrait, and case-study review cards. Three metrics count once; the 1:1 ratio stays static. Reviews show specialty, region, preparation period and outcome, label sample feedback, and report the cards at least 50% visible with a dominant-card fallback. Keyboard navigation, native horizontal scrolling, reduced motion, print and empty/single states are covered.


Final verification: 51/51 tests, typecheck and production build passed; gzip output is 75.56 kB JavaScript and 6.85 kB CSS. Chromium, restored Firefox and WebKit viewport emulation passed the seven-width layout matrix; interaction checks passed at 390 and 1440 px. Claude's final independent review approves the current implementation with no blockers; the optional one-frame entrance flash remains a polish note. Evidence and the physical-device limitation are recorded in `docs/qa.md`; CONWEB-21 remains open for physical-device coverage. Review details are in `docs/reviews/09-trust-case-studies.md`.

## Follow-up: review autoplay, suit-and-tablet photo, and CONWEB branding

User-directed scope is tracked in module `7c591b37-4714-428f-b304-af379d6ac339`: CONWEB-33 covers review autoplay, CONWEB-34 the licensed suit-and-tablet stock photo, and CONWEB-35 the shared CONWEB logo and favicon exports. The autoplay exception is limited to reviews and documents pause/resume behavior, hidden-tab/offscreen/reduced-motion/print suspension, hash-heading focus, and lifecycle cleanup. The portrait source is a licensed Pexels photograph by Mikhail Nilov, not AI-generated; the photographed person is unrelated to the fictional consultant and does not endorse CONWEB. Asset and Pretendard OFL details are in `docs/ASSETS.md`.

Coordinator verification: 67/67 tests, typecheck, production build, and Chrome/WebKit autoplay checks passed. The two focused review test files contain 24 passing tests. Physical devices remain untested under CONWEB-21. Full evidence and limits are in `docs/qa.md`. Claude's independent report `docs/reviews/10-autoplay-brand.md` remains review evidence; no edits were made to it.
