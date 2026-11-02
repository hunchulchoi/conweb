# 07 — Home scroll motion (independent review)

| | |
|---|---|
| Scope | CONWEB-27 scroll motion: `src/features/home/scrollMotion.ts`, `Home.tsx` effect swap, `scrollMotion.test.ts`. Baseline `9803f6c`, frozen uncommitted tree including the final review-only `translateY(14px)` change (`scrollMotion.ts:55`). |
| Build reviewed | Preview `127.0.0.1:4173` serving `index-Bd5Kifht.js` / `index-BVbRG0tP.css` (matches `dist`, contains the 14px change). No reviewer server started. |
| Verdict | **PASS**. No P1. One P2 polish item, which does not block the commit. |
| Commit approval | **Approved** for the current tree. P2-1 can ship now or be done as a follow-up. |

## Evidence (own Playwright runs: Chrome channel `chrome` and WebKit 2370 through playwright-core 1.64.1, viewports 390 and 1440)

- `npx vitest run src/features/home/scrollMotion.test.ts`: 7/7 pass. Root's full 42 tests, typecheck and build were not rerun.
- **Normal motion.** 46 targets are registered. None are nested inside another target, and none are in the hero. Before any scroll, 0 animations are created. Scrolling through the page fires each kind once (heading 15, row 3, photo 2, choice 3, figure 4, item 9, step 4, review 2 at 390 / 3 at 1440, form 1). The largest stagger delay is 240ms. When motion ends, every visible target has opacity 1 and transform `none`, and no scroll-motion animations are left.
- **Connectors.** At 1440, lines use `scaleX(0)`, origin `left` for the blueprint and `right` for the location result. At 390, they use `scaleY(0)`, origin `top` for the blueprint and `bottom` for the location result. These match the CSS attachment edges (`home.css:524,640,781,807`).
- **Geometry.** Review animations were paused at `currentTime 0` with the card at `translateY(14px)`. The track's `scrollHeight` equals its `clientHeight` (356/356 at 390, 421/421 at 1440) in both engines. Page horizontal overflow is 0 in every sample, and no card extends past the track's box. The review next button still scrolls the track (1→311 at 390, 1→400 at 1440). My frame sampling while animations ran did not catch the earlier 2px overflow at 20px. Root found it by pausing, and the 14px fix closes it.
- **Reduced motion.** With reduce set from the start, 0 animate calls and every target is visible. Switching to reduce mid-reveal drops scroll-motion animations 5–7→0. While reduced, scrolling creates 0. Switching back to no-preference resumes only targets not yet seen.
- **Print.** `beforeprint` drops scroll-motion animations 5–7→0, and scrolling while printing creates 0. `afterprint` resumes. Under print media emulation, 0 animations run and nothing is hidden.
- **Fallbacks.** Without IntersectionObserver, without `Element.prototype.animate`, and with `animate` throwing, all 5 sections render and 0 targets have opacity below 1. There are no page errors.
- **Focus and anchors.** Focusing a review button during its reveal cancels the animation at once (opacity 1). Tabbing to the selected program choice shows it at opacity 1 with no animation. Loading `/#contact` focuses the contact h2. That h2 is skipped, and the other contact content finishes fading in within about 30 frames.
- **Lifecycle.** Going to `/privacy` leaves 0 `data-scroll-motion` and 0 animations. Going back re-registers 46. Switching programs registers the newly shown detail photo through the MutationObserver, which animates once and does not get stuck. Code review found no stale-node leak: `register()` drops detached nodes, `seen` is a WeakSet, and cleanup disconnects both observers and removes the listeners and dataset. A StrictMode double effect is covered by that same cleanup.

## Findings

### P2-1 — One-frame full-opacity blink on entry (non-blocking polish)

`scrollMotion.ts:84` uses `{ threshold: 0.05 }` with no root margin. As a target scrolls in, the browser paints it at opacity 1 first. The IntersectionObserver callback runs after that paint, and only then does `fill: "backwards"` drop it to 0 and fade it in.

Reproduction (Chrome and WebKit, both widths): instant-scroll so `.about__row` is 30px into the viewport, then sample `getComputedStyle(el).opacity` once per animation frame. The values are `1.00, 1.00, 0.00, 0.15, 0.29, 0.40…` (WebKit: `1.00, 1.00, 0.16–0.22…`). The leading edge shows solid for one frame, vanishes, then fades in. Smooth scrolling (`global.css:5`) keeps this to a thin sliver. Jumps such as Home/End or a large keyboard step make it visible on whole blocks.

Suggested fix: start the reveal just before entry, for example `{ threshold: 0, rootMargin: "0px 0px 10% 0px" }`. Keep everything else the same. Base content stays visible, so the no-hidden-CSS rule still holds.

## Out of scope (no action for this task)

- An `IntersectionObserver` constructor that throws crashes the whole page (`pageerror: io`, 0 h2). `setupScrollMotion` catches it (`scrollMotion.ts:85-86`). The throw comes from the unguarded observer in `FloatingInquiry.tsx`, which predates this change. This is an exotic environment and not a regression from this delta.
- Firefox and physical devices remain unverified under CONWEB-21.
