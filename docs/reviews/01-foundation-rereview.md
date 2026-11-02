# Checkpoint 1 re-review — foundation fixes

Reviewer: Claude (independent). Branch `feat/frontend-mvp`, baseline asset commit `eda08f2`, uncommitted app foundation (2026-11-02).
Inputs: `DESIGN.md`, `docs/reviews/01-foundation.md` (previous findings), Terra receipt `/tmp/conweb-terra-foundation-fixes.md`. The receipt was checked against the source, re-run output and mutation tests. It was not taken on trust.

Out of scope and not flagged: the full home sections, hero photo usage, program/review interactions, the contact form, the fixed CTA and Q2 (active-section highlight on placeholder anchors). These belong to checkpoints 2 and 3.

## Verdict

| Phase | Result |
| --- | --- |
| Spec compliance | **PASS.** B1–B5 and S1–S2 are fixed. One P2 spec gap remains (local fonts not wired up, see P2-1). It does not block this checkpoint. |
| Code quality | **PASS.** Q1 and Q3–Q7 are fixed, and the regression tests catch the bugs when they are reintroduced. No P1 issues. |
| Commit checkpoint 1 now? | **Yes.** Commit the foundation. Fix P2-1 before checkpoint 3 visual QA, either as a ride-along now or as the first item of checkpoint 3. |

## Verification run (reviewer, this tree, Node v26.6.0)

| Command | Result |
| --- | --- |
| `npx vitest --run` | 1 file, 6 tests passed |
| `npm run typecheck` | exit 0 |
| `npm run build` | 27 modules. JS 185.93 kB (61.65 kB gzip). CSS 6.82 kB. Matches the receipt. |
| `npm audit` | 0 vulnerabilities |
| grep `src/` for `fetch`, `XMLHttpRequest`, `sendBeacon`, `localStorage`, `sessionStorage`, `import.meta.env`, `action=` | none |
| grep `src/`, `index.html`, `vite.config.ts` for `@import`, `@font-face`, `http`, font CDNs | none. No remote font or asset requests. |
| `.gitignore` | covers `node_modules/`, `dist/`, `.env*` |

### Mutation check of the new tests

Each fix was reverted in a scratch copy outside the repo (the repo was not touched) and the suite was re-run:

| Mutation | Result |
| --- | --- |
| Remove `key` from `ScrollToLocation` deps (Q1) | "repeated navigation to the same anchor" fails |
| Remove the `try/catch` around `decodeURIComponent` | "malformed percent-encoded hashes" fails |
| Do not set `inert` on open (Q4) | 2 menu tests fail |
| Remove the resize close (Q3) | resize test fails |
| Remove `inert` unconditionally on close (ignores earlier state) | 2 menu tests fail |

The tests check behavior. They are not tautological.

## Phase 1 — spec compliance

| ID | Status | Evidence |
| --- | --- | --- |
| B1 Button | Fixed | `src/components/Button.tsx:2-4` has `size` (`default`/`small`) and `variant` (`primary`/`light`). `src/global.css:222-240`: 56px default, 44px small, pill, `gap: 12px`, hover `translateY(-2px)`, active `scale(.98)` at 100ms, disabled opacity and `not-allowed`. The margin moved from the variant to `.hero .button` and `.policy__return`. |
| B2 Header | Fixed | `src/components/Header.tsx:4-9, 122-139`: logo → 4 menu items → `문의하기` CTA (`button button--small header-cta`). `global.css:85-111`: max width 1280px, 72px tall, 20px radius, 16/24px inset. Below 768px: 60px tall, 12/16px inset. Ivory CTA on the dark header, navy CTA on the light header. |
| B3 Policy | Fixed | `src/pages/Policy.tsx:3-17`: a draft label, separate privacy and terms copy (terms covers 이용 범위 and 권리), and a `메인 복귀` link. `global.css:280-282`: max width 760px. |
| B4 Footer | Fixed | `src/components/Footer.tsx:12-19`: the label `프론트엔드 MVP · 예시 콘텐츠`, section links (소개 / 프로그램 / 진행 과정 / 후기 / 문의하기) and policy links on an `--deep` background. No business number, address or phone was invented. |
| B5 Content contract | Fixed | `src/content/site.ts:1-28`: `ProgramId` and `Program` are exported, with `challenge`, `offerings` typed as a 3-tuple, and `deliverables`. The titles are 현황 진단 / 실행 전략 / 운영 개선. `steps` uses the spec titles and has one `deliverable` each. `reviews` has `label: "디자인 예시 후기"`, `situation`, `summary` and `body`. |
| S1 Tokens and typography | Fixed (one gap, P2-1) | `src/tokens.css:23-37` adds surface, line, error, success, the on-dark greys, easing, the 4 durations and the z-index layers 30/40/50/60. The old hardcoded greys are gone. H1 600/1.25, H2 max 44px at 600/1.3, -0.03em, `keep-all`, body 17px/1.75 (16px under 768px), eyebrow 0.16em (11px on mobile), focus 3px with 3px offset. The token names keep the foundation aliases and say so in a comment, which is acceptable. |
| S2 SectionHeading | Fixed | `src/components/SectionHeading.tsx` adds the `light`/`dark` variant. `global.css:269-272` adds the 24px description gap and the muted and dark colors. |

### Remaining spec gap

**P2-1 — Bundled local fonts are never loaded.** `src/tokens.css:2-8`, and nothing in `src/` or `index.html`.
DESIGN §5.2 requires Pretendard Variable and Cormorant Garamond as WOFF2 with `font-display: swap` and system fallbacks. Commit `eda08f2` added `public/fonts/conweb-sans-subset.woff2` (family renamed `ConwebSans`, per `docs/ASSETS.md`) and `cormorant-garamond-latin-500.woff2`. No `@font-face` references either file, and the font stack asks for `"Pretendard Variable", Pretendard`.
Repro: open the built site on a machine without Pretendard installed. Body text renders in Apple SD Gothic Neo or Segoe UI, and DevTools → Network shows no `.woff2` request. `grep -rn "fonts/" src dist/assets/*.css` returns nothing.
Fix direction: add `@font-face { font-family: "Conweb Sans"; src: url("/fonts/conweb-sans-subset.woff2") format("woff2"); font-weight: 100 900; font-display: swap; }` and a matching Cormorant 500 rule, then put `"Conweb Sans"` first in the stack. Optionally preload the sans subset (about 105 kB). Nothing breaks today because the fallbacks render, so this does not block the commit. It must land before the checkpoint 3 visual and typography QA.

### Assets and licensing

- `public/fonts/Pretendard-OFL.txt` and `Cormorant-Garamond-OFL.txt` are present and contain the OFL 1.1 text with the original copyright lines. The subset is renamed to avoid Pretendard's reserved font name. Sources are documented in `docs/ASSETS.md`.
- The hero WebPs are documented under the Unsplash License, with a note that they do not represent CONWEB. They are not used yet; the hero is a solid `--deep` placeholder. That is checkpoint 3 scope.
- `public/favicon.svg` is original simple geometry with no reference-site marks.
- Fonts are not runtime-referenced (P2-1), but no remote font imports exist either.

## Phase 2 — code quality and correctness

| ID | Status | Evidence |
| --- | --- | --- |
| Q1 Repeated anchor | Fixed | `src/App.tsx:9-16`: the deps now include `location.key`, so a second click on the same anchor scrolls again. Test `app.test.tsx:48-58` covers it, and the mutation test confirms it. |
| Malformed hash | Fixed | `App.tsx:12-13`: `decodeURIComponent` is wrapped in `try`/`catch`. If decoding fails, the raw id is used and `getElementById` returns null without crashing. Test `app.test.tsx:60-63` covers it, and the mutation test confirms it. |
| Q3 Resize | Fixed | `Header.tsx:47-48, 87`: the `resize` listener is added while the menu is open and removed in cleanup. Test `:92-106`. |
| Q4 Inert | Fixed | `Header.tsx:44-46, 86`: `inert` is set on `main`, `footer`, `.site-header` and `.skip-link`, and each element's earlier `inert` state is restored. The dialog is a sibling of the header, not inside it, so it stays reachable. Cleanup removes `inert` before focusing the trigger, so the trigger can take focus. The previous body `overflow` is restored. |
| Menu focus | OK | Focus moves to the first item on open. Tab and Shift+Tab wrap, including when focus is outside the menu. Escape, link select and the close button all close the menu and return focus to the trigger. Tests `:28-46, :65-90`. |
| Q5 | Fixed | `role="group"` on the placeholder anchors (`Home.tsx:30`). `aria-controls` is only set while the menu is open (`Header.tsx:134`). The 404 page uses `Link` (`App.tsx:37`). `index.html` links `/favicon.svg`. |
| Q6 | Fixed | `package.json` `engines: ^22.12 \|\| ^24 \|\| >=26`. |
| Q7 | Fixed | 6 meaningful tests (see the mutation table). |

No P1 correctness, security or privacy issues. No network, storage or env access. The lockfile is unchanged in nature and the audit is clean.

## Optional nits (non-blocking; fold into checkpoint 3 or 4)

1. **Focus after a desktop resize lands on `<body>`.** `Header.tsx:91` focuses the trigger, but at 1024px and wider the trigger is `display: none` (`global.css:136-137, 331-333`). jsdom ignores CSS, so the test passes while a real browser drops focus. Consider focusing `#main-content` or the brand link when the trigger is hidden.
2. **`Button` has no default `type`.** `Button.tsx:3`. Inside the checkpoint 2 form, any `Button` without an explicit `type` will submit the form. Default it to `type="button"` and let callers pass `type="submit"`. Tell Luna either way.
3. **`reviews` carries duplicate fields.** In `site.ts:25-27`, `quote` equals `summary`, and `attribution` overlaps `label`. Drop the legacy fields, or document which ones the home page reads, so the copies cannot drift apart. `Step` and `Review` types are not exported, unlike `Program`. Consumers can use `(typeof steps)[number]`, but exporting them would be consistent.
4. **`Button` builds its class string with double spaces** (`Button.tsx:3`). Cosmetic only.
5. **Back/forward always scrolls to the top or to the hash.** `ScrollToLocation` runs on every `key`, including POP, so the browser's scroll restoration is overridden. This is acceptable for a single-page landing. Revisit if longer policy pages appear.
6. **A few literal colors remain** (`white` in the skip link, header, menu and footer, and the header's `rgba` values). Swap them for `--surface` and token-derived values when convenient.
7. **No CTA has `aria-current` for "contact".** `current` can be set to `contact`, but nothing reads it. This goes with Q2, which is deferred to checkpoint 3.

## Limitations

- jsdom only. There was no real-browser layout check at 320–1440px, no contrast measurement on rendered pixels and no Lighthouse run. Nit 1 was found by reading the CSS, not observed in a browser.
- The font name table was not inspected (fontTools is not installed). `docs/ASSETS.md` was relied on for the `ConwebSans` rename. Those assets were already committed in `eda08f2`.

## Recommendation

Commit checkpoint 1 now. Spec and quality both pass, and the earlier blockers are verified fixed with regression tests that catch them when reverted. Track P2-1 (`@font-face` for the bundled fonts) as a required item before checkpoint 3 visual QA. Pass nit 2 (`Button` default `type`) to Luna before checkpoint 2 starts. The other nits are optional polish.
