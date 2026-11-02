# Checkpoint 1 review — foundation

Reviewer: Claude (independent). Baseline `f53cf68`, reviewed uncommitted working tree on `feat/frontend-mvp` (2026-11-02).
Reference: `DESIGN.md` (accepted), `docs/implementation.md`. Terra receipt `/tmp/conweb-terra-foundation.md` was checked against the filesystem and re-run output, not trusted.

Out of scope and not flagged: full home sections, contact form, hero photography, final homepage, fixed CTA.

## Verdict

| Phase | Result |
| --- | --- |
| Spec compliance | **BLOCK** (small, fixable gaps in Button, header, policy, footer, content contract) |
| Code quality | **Not formally run** (gated on spec). Correctness, security and dependency notes found during the spec pass are listed below. |
| Commit checkpoint now? | **No.** Commit after the B1–B5 fixes and one re-review. No security blockers. |

## What passes

- Vite 8 + React 18 + TS 5 + React Router 7 app runs. Scripts `dev`, `build` (tsc then vite), `typecheck`, `test` all work.
- Routes `/`, `/privacy`, `/terms`, plus a 404 fallback. Skip link to `#main-content`.
- `programs` ids are exactly `diagnose` / `strategy` / `operations` and typed as a union (`src/content/site.ts:2`).
- Mobile menu (`src/components/Header.tsx:44-89`): focus goes in on open, Tab and Shift+Tab wrap, Escape closes, focus returns to the trigger, body scroll is locked and restored, `role="dialog"` + `aria-modal` + label. Covered by a test.
- Accessible names: brand link "CONWEB 홈" (label contains the visible text), "메뉴 열기" / "메뉴 닫기", decorative arrow is `aria-hidden`. Focus ring is 3px, with an inverse color on dark surfaces.
- Color tokens match the DESIGN hex values. Button is pill-shaped (`border-radius: 999px`).
- No transmission or persistence: no `fetch`, `XMLHttpRequest`, `sendBeacon`, `localStorage`, `sessionStorage`, `<form action>` or `import.meta.env` in `src/`.
- No fake company or medical claims. Program, step and review copy is neutral. Reviews are labeled "데모 후기 NN", and the policy says it is a draft, not a legal document.
- `.env` (contains only `PLANE_PROJECT`) is gitignored (`.gitignore:3`) and not in `dist/`. Every lockfile entry resolves from `registry.npmjs.org`. `npm audit` finds 0 vulnerabilities.

## Findings (severity-ranked)

### Blocking (spec)

**B1 — Button sizes and states missing.** `src/global.css:215-228`, `src/components/Button.tsx:2-7`
DESIGN §6: `Button` default 56px, small 44px, pill, states default/hover/active/focus-visible/disabled. §7: hover `translateY(-2px)`, active `scale(.98)`.
The code has one size (`min-height: 44px`), no size prop or variant, and no hover, active or disabled styles. `gap: 32px` is off-spec for an icon+label pill. `.button--light` also carries `margin-top: 40px`, which mixes layout into a variant.
Repro: `<Button disabled>` looks the same as an enabled button. No 56px default is available.

**B2 — Header structure differs from spec.** `src/components/Header.tsx:4-11, 109-130`, `src/global.css:80-99`
DESIGN §4.1: logo → **4 menu items** → **contact CTA** (button style), panel max-width 1280px.
The code has 6 plain text links ("처음" and "문의하기" included), no CTA button and no max-width. Below 1440px the header stretches edge to edge. The fix is cheap now. Later it would ripple into active-section tracking and the tests.

**B3 — Policy pages lack "return to main" and specific content.** `src/pages/Policy.tsx:1-17`, `src/global.css:259-261`
DESIGN §3 and §4.8: title, draft label, body, **메인 복귀**. Reading width 760px. Terms should cover "데모 이용 범위·콘텐츠 권리 안내".
The code has no return link (only the header logo). Both pages share the same body text, so terms says nothing about usage scope or content rights. `max-width: 900px` instead of 760px.
Repro: open `/terms`. The body text matches `/privacy` and there is no in-page link back to `/`.

**B4 — Footer lacks section links and the specified demo label.** `src/components/Footer.tsx:4-20`
DESIGN §4.8 and §6: navy background, wordmark, **section links**, policy links, `프론트엔드 MVP · 예시 콘텐츠` label.
The code has policy links only, and the label reads "본 사이트는 데모입니다." instead. (No business number, address or phone was invented, which is good.)

**B5 — Content contract too thin for checkpoint 2/3 consumers.** `src/content/site.ts:1-61`
DESIGN §4.4: the program detail shows target, **해결 과제**, **3 provided items**, **예상 산출물**. Example names are 현황 진단 / **실행 전략** / 운영 개선.
`Program` has `summary`, `audience`, `deliverables` (2 items). It has no challenge field and no offerings list, and `strategy` is titled "전략 설계".
DESIGN §4.5: each step has a short description plus **one deliverable**, with titles 초기 상담 / 현황 진단 / 실행안 설계 / 실행 점검. `steps` has neither the deliverable nor the spec titles.
DESIGN §4.6: each review has a situation, a 2–3 line summary, a full body, and the label "디자인 예시 후기". `reviews` has `quote` and `attribution` only.
Freezing these types now prevents Luna (contact) and Terra (home) from each inventing their own fields. Also add `as const` or a `ProgramId` export so the contact form's select value can reuse the union.

### Should fix (spec, non-blocking)

**S1 — Token set incomplete and typography drifts.** `src/tokens.css:1-24`, `src/global.css:31-38, 63-71, 206-209, 235-238`
- Missing tokens: `surface #FFFFFF`, `line #DED9CE`, `error #A92E30`, `success #23634B` (checkpoint 2 needs error and success), easing and durations (§7), z-index layers (§5.3: header 30, CTA 40, menu 50/60). The code hardcodes z-index 50/100/200 and literal greys `#bbc4c6`, `#d9e0e1`, `#b7c2c5`, `#d4d6d2`.
- H2 is `clamp(30px,4vw,48px)`; spec max is 44px. H1 is weight 650 / line-height 1.2; spec is 600 / 1.25. Heading letter-spacing is -0.045em; spec is -0.03em, plus `word-break: keep-all`. Eyebrow tracking is 0.12em; spec is 0.16em. Body is not set (inherits 16px, line-height 1.7); spec is 17px / 1.75 desktop and 16px mobile.
- Focus `outline-offset: 4px`; spec is 3px (`global.css:24`).
- Token names differ from DESIGN (`--navy` vs `--color-ink`) and the file is at `src/tokens.css`, not `src/styles/tokens.css`. Acceptable if documented. Matching would be cheaper now than later.

**S2 — `SectionHeading` has no dark variant and an unstyled description.** `src/components/SectionHeading.tsx:2-18`. DESIGN §6 lists light and dark states, and `.section-heading p` has no 24px gap or muted color.

### Correctness and quality notes (from the spec pass)

**Q1 (medium, confirmed) — Clicking the same anchor twice does not scroll.** `src/App.tsx:8-17`
`ScrollToLocation` depends on `[pathname, hash]`. React Router turns a same-URL `<Link>` click into a `replace` with a new `location.key` but the same hash, so the effect does not re-run. `Link` also calls `preventDefault`, so the browser does not scroll natively either.
Repro: click 소개, scroll back to the top, click 소개 again. Nothing happens. A scratch Vitest run (outside the repo, with a `scrollIntoView` spy) logged `scroll calls after 1st: 1 after 2nd: 1`.
Fix direction: add `location.key` to the deps, or scroll in the link's `onClick`.

**Q2 (low) — Active-section highlight is wrong on placeholder anchors.** `src/pages/Home.tsx:31-34` together with `Header.tsx:31`. All four spans share one row and one `top`, so the strict `>` check always picks `programs`. Clicking 문의하기 sets `contact`, then the next scroll event resets it to `programs`. This goes away when the real sections land. Note for checkpoint 3.

**Q3 (low) — Menu stays open after resize.** If the menu is open and the viewport grows past 1024px, the trigger hides but the full-screen dialog stays open and scroll stays locked. Closing still works through the × button and Escape. Consider closing on a `matchMedia('(min-width:1024px)')` change.

**Q4 (low) — Background stays in the accessibility tree.** `aria-modal` is set but the page behind the menu is not made `inert`. Screen-reader virtual cursors on some AT/browser pairs can still reach it. Consider `inert` on `main` and `footer` while open. The Tab trap itself is fine.

**Q5 (low) — Minor a11y and markup issues.**
- `aria-label` on a plain `div` (`Home.tsx:30`) is not exposed. Use `role="group"` or drop it.
- `aria-controls="mobile-menu"` points to a missing id while closed (`Header.tsx:124`).
- The 404 page uses `<a href="/">` (full reload, `App.tsx:37`). Prefer `Link`.
- No favicon, so the browser logs a 404 for `/favicon.ico`.

**Q6 (info) — Toolchain needs a recent Node.** Vite 8 and Vitest 5 do, and verification used Node v26.6.0. Add `"engines"` to `package.json` or note it in the README. The `fsevents` install-script warning is harmless.

**Q7 (info) — Tests cover only 2 flows.** Policy round trip and the menu trap. They do not cover forward Tab wrap, closing on link select, focus restore after link select, or anchor scrolling (Q1). A regression test for Q1 is recommended.

## Tests run (reviewer, this tree)

| Command | Result |
| --- | --- |
| `npx vitest --run` | 1 file, 2 tests passed (659ms) |
| `npm run typecheck` | exit 0, no diagnostics |
| `npm run build` | 27 modules; JS 184.81 kB (61.34 kB gzip, under the 180 KB budget); CSS 5.29 kB |
| `npm audit` | 0 vulnerabilities |
| grep for network/storage APIs in `src/` | none |
| `.env` ignore and bundle check | ignored; not in `dist/` |
| Scratch Vitest for Q1 (outside the repo, removed nothing) | reproduced the bug |

## Limitations

- No real-browser visual QA (layout at 320–1440px, contrast measured on rendered pixels, focus visibility on the translucent header). jsdom only.
- No Lighthouse run. Token and typography checks were made by reading the CSS against DESIGN §5–§7.
- Code-quality phase not formally run because spec is blocked. Re-review should include it.

## Recommendation

Do not commit checkpoint 1 yet. Dispatch B1–B5 (all small). S1 and Q1 should ride along because checkpoints 2 and 3 depend on the tokens and anchor behavior. Q2–Q7 can be deferred. After the fixes, a short re-review covering spec and quality should be enough to commit. No security or dependency blockers.
