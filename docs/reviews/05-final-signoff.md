# 05 — Final signoff (targeted re-check of 04 P2s)

| | |
|---|---|
| Scope | Only the changes that resolve 04 P2-1 and P2-2, plus the bundled small visual edits (spare grid track, audience label, blueprint spine/branches, `keep-all` headings, mobile marker inset). Everything else was accepted in 04 and was not re-audited. |
| P2-1 image height | **PASS** |
| P2-2 stagger blink | **PASS** |
| Bundled visual edits | **PASS**, no regressions found |
| Commit approval | **Approved.** The root agent can run the final build/QA (and regenerate the font subset if needed), then commit. |

## Evidence (reviewer, frozen tree, own preview on port 4791)

- `npx vitest run`: 3 files, 30/30 passed. `npm run typecheck`: passed. `vite build` to a scratch outDir: passed (CSS 22.89 kB, JS 211.39 kB / 68.26 kB gzip).
- Browsers: Playwright-core 1.65 with Chromium 1243 (Chrome for Testing) and WebKit 2370, run against a production `vite preview`.
- The Terra report (`/tmp/conweb-terra-final-fixes.md`) was used only as a pointer. Every result below was measured independently.

### P2-1 — PASS
`home.css:467-472`: `.about__photo img, .program-detail__photo img` now sets `height: auto`, so CSS `aspect-ratio` takes effect. Image sizes were identical in Chromium and WebKit:

| Width | About photo | Program photo | 04 expected |
|---|---|---|---|
| 320 | 280×210 | 236×118 | — |
| 390 | 350×263 | 282×141 | about ≈350×263 ✔ |
| 768 | 361×451 | 336×168 | — |
| 1280 | 588×735 | 633×317 | 588×735 / ≈633×317 ✔ |
| 1440 | 596×745 | 644×322 | — |

`scrollWidth` equals the viewport width at every width in both engines.

### P2-2 — PASS
`Home.tsx` node animation options are now `{ duration: 500, delay: index * 75, easing, fill: "backwards" }`. Chromium at 1280 with the animation clock paused, using effective opacity (including the parent figure's fade) of blueprint items 1–5. Delays are 0/75/150/225/300, and every item has `fill: backwards`:

| t (ms) | Items 1–5 |
|---|---|
| 0 | 0, 0, 0, 0, 0 |
| 150 | 0.68, 0.50, 0, 0, 0 |
| 295 | 0.94, 0.91, 0.82, 0.59, **0** (04 measured 0.95) |
| 305 | 0.94, 0.92, 0.84, 0.64, **0.06** |
| 450 | 0.99, 0.99, 0.98, 0.95, 0.87 |
| finished | 1, 1, 1, 1, 1 |

Opacity now rises steadily with no flash during the delay. Without JS, IntersectionObserver or WAAPI, the base style is unchanged, because the backwards fill applies only while an animation exists.

### Bundled visual edits — PASS
- **Spare grid track** (`home.css:119,131`): `grid-template-rows: repeat(var(--program-count), auto) 1fr` with the panel spanning `calc(count + 1)`. `--program-count` is set inline in `Programs.tsx:91`. At 1280 and 1440 all three choices are a compact 120px, and the panel (1075/1080px) takes the spare row. Both engines resolve `calc()` in `span`.
- **Audience label**: the `dt` reads `이런 원장님께`.
- **Blueprint spine and branches**: screenshots at 1280 and 320 show the hub line meeting the vertical spine, with a branch and endpoint for each item. On mobile, the vertical connector from the hub meets the top rule of the `ol` spine. No overflow.
- **`keep-all`**: infographic headings compute `word-break: keep-all`. At 320, `같은 기준으로 살펴보는 입지` no longer breaks inside a word.
- **Mobile marker inset**: at 320 the process markers start at x=17 (in 04 they were flush at 0), and the `li` content starts at x=40.

## Not verified
Firefox, physical devices and Lighthouse. These are owned by the root agent's final QA, as in 04.
