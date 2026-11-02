# 06 — Horizontal reviews + infographic icons (independent review)

| | |
|---|---|
| Scope | User follow-up: horizontally scrollable reviews (`Reviews.tsx`, `reviews.css`, `reviews.test.tsx`) and restrained icons on the three infographics (`DiagramIcon.tsx`, `infographic-icons.css`, icon use in `HomeSections.tsx` / `Programs.tsx`, `docs/ASSETS.md` attribution). Baseline `3ce1c6c`; uncommitted tree reviewed while frozen. |
| Reviews scroll | **PASS** after the boundary-focus fix (P1-1, found during this review and fixed by Luna, then rechecked) |
| Infographic icons | **PASS** |
| Open items | P2-1 desktop counter (non-blocking polish), P3 notes |
| Commit approval | **Approved.** P2-1 does not block the commit. It can ship now or be fixed as a follow-up. |

## Evidence (independent, not taken from worker reports)

- Final tree: `Reviews.tsx`/`reviews.css` 13:56:59, `reviews.test.tsx` 13:57:09, `infographic-icons.css` 13:52:20, font subset 13:58:23. `dist` 13:58:41.
- `npx vitest run`: 4 files, **35/35 passed**. `npm run typecheck`: clean.
- `vite build` to a scratch outDir gave the same hashes as `dist` (`index-B-c4N13k.js`, `index-BVbRG0tP.css`), and the font is byte-identical (`cmp`). The preview at `127.0.0.1:4173` serves those hashes, so the preview was fresh. No reviewer server was started.
- Browsers: playwright-core 1.64.1 from a local npx cache, with **Chrome 156** (`channel: "chrome"`) and **WebKit 2370 (27.2)**, run in dedicated contexts. Firefox was not run (already tracked as unverified).
- `package.json` and `package-lock.json` are unchanged, so there are no new dependencies. No external requests were made at any width (request listener, 0 non-local requests). The only external URLs in the bundle are React/React Router doc and namespace strings.
- Reviewer scripts and logs are in the session scratchpad (`qa/qa.mjs`, `qa/qa2.mjs`, `final-*.txt`). Root evidence `output/qa/followup-chromium.txt` (7-width PASS) is consistent with these results.

## Reviews — measured behaviour

Widths: 1440, 1024, 768, 390 and 320 in Chromium. Tests marked "both" were also run in WebKit at 1440, 390 and 320.

| Check | Result |
|---|---|
| Overflow and edges (both) | `scrollWidth − clientWidth` = 400 / 405 / 307 / 564 / 458. Snap rests at `scrollLeft` 1 because of the 1px `scroll-padding-inline`, and the code treats `>1` as the start, so "previous" is correctly off at load. |
| Next/back to all endpoints, mouse at real coordinates (both) | 1440: 1→400→(edge no-op)→1. 390: 1→311→564→311→1. 320: 1→252→458→252→1. **`scrollY` unchanged on every click.** |
| Keys on track (both) | Home / ArrowRight / End / ArrowLeft reach 1 / step / max / step. `scrollY` is constant after focus. |
| Nested controls | With focus on `내용 더 보기`, the handler returns early: End leaves the track alone and the browser scrolls the page natively, and ArrowRight is native container scroll. Not hijacked. |
| Native scroll | Wheel `dx` 1→max (Chrome 1440 and 320, WebKit 1440/390/320). Touch swipe through CDP `synthesizeScrollGesture` at 390: 1→311. Buttons and counter update from the `scroll` event. |
| Boundary focus (both, after fix) | Enter on "next" until the end keeps focus on `다음 후기` (`aria-disabled="true"`). A further Enter or Space is a no-op with no scroll. "previous" works the same way. Arrows at the edge show opacity 0.48 and `cursor: default`. |
| Visible-range status | 390/320: `01–02 / 03` ↔ `02–03 / 03`, with matching SR text. At ≥768 it always reads `01–03 / 03` (see P2-1). |
| Expansion (all widths) | The card grows (e.g. 401→476 px at 1440), the body is visible, and navigation state is unchanged. |
| Resize after scrolling | 1440 (sl 400) → 390: sl 311, both arrows on, `02–03`. → 1440: sl 400, next off. → 2200: track capped at 1204, state correct. |
| Reduced motion (both) | `reducedMotion: reduce`: at 30 ms after click, sl is already 400 (instant). Without it, sl is 1 at 30 ms in Chrome and 47 in WebKit (smooth). |
| Focus rings | Keyboard Tab order: track → 3 toggles → previous → next, all `:focus-visible` with a 3px solid `rgb(36,101,167)` outline. In WebKit, macOS skips buttons in Tab by default, which is engine behaviour. |
| Page width | `documentElement.scrollWidth == innerWidth` at every width (the mobile `margin-right:-20px` bleed does not overflow the page). |
| Print (both) | Track is `display:grid` with `overflow:visible`. All 3 cards are full width, all 3 bodies are `display:block` (height 30), and the navigation and toggles are `display:none`. The print layout ignores the scroll position. |
| Single / empty | Single: unit test (no controls, expand works) and `items.length===1` gets the `--single` class. Empty: the code path renders `.empty-state` with a CTA (code-read only, see P3-3). |

## Icons — measured behaviour

- **13 instances** (5 blueprint, 4 location, 4 roadmap). They use 11 distinct Solar Linear glyphs: `map-point` and `settings` appear twice, both with the right meaning.
- At **all 5 widths: 65/65** are 24×24, `stroke-width: 1.5px` on every path/circle/ellipse, `aria-hidden="true"`, `focusable="false"`, and have zero bounding-box overlap with sibling number, title or text nodes.
- Colour: muted gold `#927a50` on ivory, and `#d6bd8c` on the navy roadmap. They have a single tone, no fill, no emoji, and look consistent with the existing gold hairlines (screenshots checked at 1440/390/320).
- Numbers `01–05`, `PHASE 0n` and all text labels are kept, and the icons do not replace the copy.
- Blueprint grid is `48px 24px 1fr` at ≥768 and `32px 24px 1fr` at <768. The `.blueprint .blueprint__body li` (0,2,1) selector beats `home.css` `.blueprint li` (0,1,1) regardless of import order, so there is no cascade regression. The `::before`/`::after` spine branches are unchanged.
- Final `keep-all` paragraph wrap: at 390, the blueprint descriptions break at word boundaries (`…함께 / 살핍니다.`) with no split Korean endings.
- Attribution in `docs/ASSETS.md`: creator 480 Design (Figma link), **CC BY 4.0** (not MIT) with licence link, source Iconify `@iconify-json/solar` 1.2.13, and changes ("converted to JSX, styled for size and color; geometry unchanged"). There is also a header comment in `DiagramIcon.tsx:1`. No runtime icon service and no package dependency.

## Findings

### P1-1 — Boundary arrow dropped keyboard focus — **FIXED, rechecked PASS**
Before the fix, the arrows used native `disabled`. Pressing Enter on "next" until the last position disabled the focused button, and `document.activeElement` became `BODY` in both Chrome and WebKit, so screen-reader users lost their place. Luna replaced it with `aria-disabled` plus guarded no-op handlers (`Reviews.tsx:189-216`) and `[aria-disabled="true"]` styling (`reviews.css:105-109`). The new unit test covers focus retention and Enter/Space at the edges. Browser recheck results are in the table above.

### P2-1 — Desktop/tablet counter never changes (non-blocking)
`Reviews.tsx:44-56` (`getVisibleReviewRange`) counts any card with even 1px inside the track as visible. At ≥768 the cards are `min(520px, 46%)` (`reviews.css:21`), so the track always shows parts of all three. At 1440, the start position shows card 3 only 123/520 px, and the end position shows card 1 only 122/520 px. Both states read `01–03 / 03` (SR: "1번부터 3번까지"), so the status says nothing about position on desktop. The unit test `desktop counter reports the visible range when the last card cannot align at start` locks in this behaviour.
- Repro: open 1440×900, go to `#reviews`, click → (or press End). The counter stays `01–03 / 03`.
- Suggested fix: count a card only when at least ~50% of its width is inside the track (`min(rect.right,right) − max(rect.left,left) ≥ rect.width/2`). This would read `01–02` ↔ `02–03` at 1440/1024/768, and mobile output would not change. Update the test to match.

### P3 notes (no action required)
1. `Reviews.tsx:182`: `aria-label="후기 탐색"` is on a `div` with no role, so assistive technology ignores it. Either add `role="group"` or remove the label.
2. The `streets` glyph (location `02 주변환경`) reads as a crossed box at 24px and looks a bit like a placeholder. This is subjective, and a design pass could swap it for a neighbourhood or map glyph from the same set.
3. There is no unit test for the empty-state branch, and no unit test that keys on nested controls are ignored or that reduced motion selects `behavior: "auto"`. All of these were browser-verified above.
4. Element screenshots of tall sections show the fixed header and skip link. This is a capture artifact: the skip link stays at `top:-80px` and unfocused on a real page.

## Approval
Commit **approved** for the reviewed scope (app files listed above plus `docs/ASSETS.md`). P2-1 is optional polish and can ship as a follow-up. Root owns the remaining docs, font, Plane and commit.
