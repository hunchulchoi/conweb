# 09 — Trust metrics, consultant profile, case-study reviews (independent review)

| | |
|---|---|
| Scope | CONWEB-30–32, uncommitted tree on `feat/frontend-mvp` (base `86f35e3`): `src/content/expertise.ts`, `TrustMetrics.tsx`, `ConsultantProfile.tsx`, `expertise.css`, `expertise.test.tsx`, `Home.tsx` integration, `scrollMotion.ts`/`.test.ts` selector additions, `site.ts` review data, `Reviews.tsx`, `reviews.css`, `reviews.test.tsx`, `DESIGN.md` §16, `public/fonts/conweb-sans-subset.woff2`. |
| Build reviewed | Preview `127.0.0.1:4173` serving `assets/index-9U6BXqYh.js` / `index-CFmj-NKS.css` (contains the new copy: "실제 실적 아님", "원장 코멘트"). No reviewer server, no full test/build rerun (root owns those). |
| Verdict | **Final: PASS, no remaining blockers** (follow-up recheck, see bottom). Original: PASS with one P2, no P1. |
| Commit approval | **Approved** for the current tree. P2-1, P3-1 and P3-3 are resolved; P3-2 stays optional. |

## Evidence

Browser facts below come from my own Playwright run (playwright-core 1.64.1, own scratch session — not the root `conweb-ux` / `conweb-firefox` sessions): Chrome channel `chrome`, Firefox Nightly 1569, WebKit 2370; viewports 390×844 and 1440×900. Code facts are marked as such. No physical-device testing was done; the existing 21 physical-device limits remain untested and are not covered by this review.

- **Default values / static SR (code + browser, all 3 engines).** Before entry the visual numbers are already final (`12,4,5,1`). Each value has an `aria-hidden` visual span plus a visually hidden final span (`12+`, `4단계`, `5가지`, `1:1`), so assistive tech never hears intermediate values. Server/no-JS markup renders final values (`TrustMetrics.tsx:79-80`).
- **Counter lifecycle (browser).** At both widths the metrics band starts exactly at the fold (top = 844 / 900), so nothing counts on load. Scrolling it into view counts once, then stays final (Chrome `12→1,0,1,0→6,2,2,0→…→12,4,5,1`; WebKit and Firefox similar). Code: the observer disconnects on first intersection and the `done` guard stops re-entry (`TrustMetrics.tsx:43-45`). Unit test covers re-entry with 0 queued frames.
- **Reduced motion (browser, 3 engines).** With `reducedMotion: reduce`, values stay `12,4,5,1` through scrolling with no counting. Mid-animation switch to reduce finishes immediately (unit test `expertise.test.tsx:65-70`).
- **Print / errors / unmount (code + unit tests).** `beforeprint`, `print` media change, missing or throwing `IntersectionObserver`/`requestAnimationFrame`, and unmount all go through `finish()`. That cancels the frame, disconnects the observer and writes final values. Cleanup removes the `beforeprint` and both media listeners. StrictMode double-run is safe because cleanup sets `disposed` and the second effect builds fresh state.
- **Print output (Chrome PDF, A4, backgrounds off).** Metric numbers and labels print as readable dark/gold text. The consultant section prints fully with its "가상 인물 · 예시 프로필" and "예시 이미지" labels. See P2-1 for the DEMO notice.
- **Photo geometry (browser, 3 engines).** Source is 1200×900, and the `width`/`height` attributes match. Desktop crops to 4:5 (491×614, ratio 0.800). Mobile crops to 4:3 (350×263). The image loads (`naturalWidth` 1200). No horizontal page overflow at either width.
- **Consultant entry motion (code + browser).** `.consultant__photo` uses the photo kind, and each direct child of `.consultant__content` uses the heading kind. No nesting: the content wrapper and the `li` items are not targets (unit test `scrollMotion.test.ts`). Registered targets: 56 (was 46 in review 07, +10 consultant). After scrolling, every consultant target has opacity ≈1. Stagger delay is capped at 240ms by the existing code.
- **Anchor / CTA (browser, 3 engines).** "상담 폼 체험하기" goes to `/#contact`, and focus lands on `#contact-title` in all engines.
- **Case-study fields (code + browser).** Each card shows 진료과 / 지역 / 준비 기간 / 결과 as a `dl`, the summary as `h3` under the section `h2`, a `blockquote` with the cite "원장 코멘트 · 예시 문구", and a "실제 수행 사례 아님" badge (3/3 cards). 준비 기간 and 결과 values are prefixed "예시 ·". The body says each case is hypothetical. Card `scrollHeight == clientHeight` (565 at 390, 519 at 1440), so text does not overflow. The track has no vertical overflow (605/605, 543/543).
- **Majority-visible counter (browser, 3 engines).** 390: start `01 / 03`, End `03 / 03`. 1440: start `01–02 / 03`, End `02–03 / 03`. The partial 3rd card is excluded at start, and the 1st card is excluded at end. This replaces the earlier `01–03` overcount. Code falls back to the single most-visible card when no card is ≥50% visible. Unit tests cover the sliver, oversized-card and resize cases.
- **Preserved behaviour (code + unit tests).** Keyboard Arrow/Home/End on the track, the guard that ignores keys from inner controls, `aria-disabled` boundary arrows that keep focus, the empty state (message + contact link, no region; new test), single review (no controls, expand works), and print layout keeping all bodies. The contact form files are untouched in this diff, so the memory-only form behaviour is unchanged.
- **False-claim disclosures (code).** `expertise.ts` header comment marks the content as illustrative. Metric labels describe scope or process ("계획 검토 항목", "준비 과정 예시"), not performance or client counts. The band shows "DEMO · 실제 실적 아님". The profile shows "가상 인물 · 예시 프로필" and "예시 이미지", and its section titles say "예시". DESIGN §16 records the single counter exception and the no-misleading-claims rule.
- **Font subset (tooling check).** I parsed the new subset (632 code points) against every character in `DESIGN.md`, `src/**/*.ts(x)`, `src/**/*.css` and `index.html`. Only `§` in a `tokens.css` comment is missing, so no rendered text falls back.
- **Errors.** 0 page errors and 0 console errors across all 6 engine/width runs.

## Findings (severity-ranked)

### P2-1 — DEMO disclosure is overprinted by the fixed header in Chrome print

**Status: resolved in follow-up** (see Follow-up recheck).

In Chrome's A4 PDF of the 1440 layout, the metrics band starts page 2. The `position: fixed` `.site-header` logo ("CONWEB.", bbox ≈ x40–117, y33–44) prints on top of "DEMO · 실제 실적 아님" (bbox x24–98, y30–38), which makes the notice unreadable. The metric numbers right below it print cleanly, so the printed page shows the figures without their disclaimer. This is the one place where the false-claim guard fails.

Root cause: the header repeats on several printed pages (pages 1, 3, 4 and 10 of 10). That is a pre-existing global print behaviour, but this change places a trust-critical line where it collides with it. The collision depends on page breaks, and I only verified Chrome/A4.

Suggested fix, smallest first: hide `.site-header` in `@media print`, or give `.trust-metrics` a print rule (e.g. `break-before: avoid` plus top padding) so the notice cannot sit under the header. Keep the notice in the same block as the numbers.

### P3-1 — "1:1" metric counts through "0:1"

**Status: resolved in follow-up.**

`trustMetrics[3]` is `{ value: 1, suffix: ":1" }`. While counting, it shows `0:1` for about the first half of the 900ms (Chrome samples `…,0` → `…,1`). A ratio is not a quantity, so the count adds nothing and briefly shows a meaningless ratio. Suggest leaving it static (e.g. an `animate: false` flag) or counting only the three quantities.

### P3-2 — Final→0 flash at entry (same class as review 07 P2-1)

**Status: open, optional.** Not changed in the follow-up (`threshold: 0.05`, no `rootMargin`). Not a blocker.

Values start final and are set to 0 on the first frame after the observer fires at `threshold: 0.05`. In practice the band enters from the bottom with the numbers near its top edge, so a short "12" may show for one frame before dropping to "0". Optional: add `rootMargin: "0px 0px 10% 0px"` so the reset happens just before entry. Default-visible final values must stay as they are.

### P3-3 — Consultant photo reuses the operations-program photo and shows a white coat

**Status: resolved in follow-up.**

`/media/medical-professional.webp` is also the image for the "운영·리뉴얼" program (`site.ts:106`). Within one scroll it appears as a program illustration and as the portrait of fictional consultant "서지안". The white coat and stethoscope also suggest a clinician, while the role is "개원 계획 컨설턴트". The disclosures ("가상 인물", "예시 이미지") are in place, so this is not a false-claim issue. It is content polish: use a distinct non-clinical image, or keep this one and make the alt reflect it.

Coordinator update received during review: root is replacing this asset with a licensed portrait (Terra owns the path, caption and position change). The photo-geometry evidence above applies to the current 1200×900 asset only. The new portrait needs its own check of intrinsic `width`/`height` versus the 4:5 desktop and 4:3 mobile crops, `object-position` on the face, the "예시 이미지" caption, licence attribution, and font-subset coverage if the caption text changes.

### Notes (no action needed for this scope)

- 진료과 and 지역 values (e.g. "내과", "서울 · 마포구") have no "예시 ·" prefix, unlike 준비 기간 and 결과. The card-level "실제 수행 사례 아님" badge and the hypothetical body text cover them, so I accept this as is.
- In print, the skip link "본문 바로가기" and the floating contact button also appear on pages. Both are pre-existing and outside CONWEB-30–32.

## Not covered

- Full test suite, typecheck, and build (root is running them). I did not rerun them.
- Real-device testing. The existing 21 physical-device limits remain untested.
- Firefox and WebKit print-to-PDF (only Chrome PDF was rendered). Print media emulation in all 3 engines shows the band visible with final values.

## Follow-up recheck (fixes for P2-1, P3-1, P3-3)

Scope: only the fix source plus a new browser run against the rebuilt preview (`127.0.0.1:4173`, now serving `assets/index-BHO4vYPh.js` / `index-BtfWqDHQ.css`). I used my own Playwright session (playwright-core 1.64.1; Chrome channel, Firefox Nightly 1569, WebKit 2370; 390×844 and 1440×900), not the root sessions. I did not rerun the full suite or the build; root owns those.

**Verdict: final PASS. No remaining blockers.** The only open item is optional P3-2.

### P2-1 print overprint: resolved

- **Code.** `src/global.css:372-374` adds `@media print { .site-header, .floating-inquiry, .skip-link { display: none; } }`. All three base rules come earlier: `.skip-link` at `global.css:55`, `.site-header` at `:85`, and `.button` at `:222`. `home.css:316` `.floating-inquiry` loads later but sets no `display`, so the print `display: none` wins. `src/features/home/expertise.css:34-39` print rules: `.trust-metrics` gets `background: transparent; color: var(--navy); break-inside: avoid`, the notice and `dt` get `--navy` (#14242d), numbers get `--gold-text` (#735a2a), and cells get `--line` borders.
- **Browser (print media emulation, 3 engines × 2 widths).** Computed `display` is `none` for `.site-header`, `.floating-inquiry` and `.skip-link`, and `block` for `.trust-metrics__notice`. Band background is `rgba(0,0,0,0)`. Notice and `dt` are `rgb(20,36,45)`, numbers are `rgb(115,90,42)`, `break-inside: avoid`. Values are `12,4,5,1`.
- **Chrome PDF (A4, 10 pages).** "DEMO · 실제 실적 아님" sits on page 2 directly above `12+ / 4단계 / 5가지 / 1:1`, with nothing over it (checked on the rendered page image). "CONWEB." now appears only on page 10, in the footer; the repeating header is gone. "본문 바로가기" and the floating button no longer print, which also clears the print note under Notes. Firefox and WebKit PDF output is still not rendered.

### P3-1 "0:1" ratio: resolved

- **Code.** `src/content/expertise.ts:6` sets `{ value: 1, suffix: ":1", animate: false, … }`. `TrustMetrics.tsx` `tick` skips metrics with `animate === false`, and `finish()` still writes final values for all metrics. Unit test `expertise.test.tsx:37-44` expects `["0","0","0","1"]` on the first frame and `"1"` for the fourth value throughout. The file has 6 tests in total.
- **Browser (3 engines × 2 widths).** The first three values count (for example Chrome 1440 `12,4,5,1 → 1,0,1,1 → 6,2,3,1 → 12,4,5,1`). The fourth value's set of sampled values is `["1"]` in every run. Reduced-motion and print paths are unchanged.

### P3-3 portrait: resolved

- **Code / asset.** `ConsultantProfile.tsx` now uses `/media/consultant-portrait.webp` with `width="1200" height="1510"`, which matches the file (checked with `sips`: 1200×1510 WebP). The caption reads "스톡 이미지 · 예시 프로필과 무관". The alt is neutral ("미소 짓는 여성의 인물 사진"). `expertise.css:13` sets `object-position: 50% 25%`. `docs/ASSETS.md:35-39` records the Unsplash source `photo-1580489944761-15a19d654956`, the Unsplash License, the 2026-11-02 download, the local size, and the non-endorsement note. The image is distinct from `medical-professional.webp` and is non-clinical (white T-shirt).
- **Browser (3 engines).** `naturalWidth/Height` is 1200×1510 and loads from the local file. Desktop crop is 491×613–614 (ratio 0.800, 4:5). Mobile crop is 350×262 (ratio 1.333, 4:3). The face is fully in frame at both crops (checked on Chrome 1440 and WebKit 390 screenshots). Horizontal overflow is 0. Photo figure opacity is ≥0.976 after scrolling, so the entry motion still completes.
- **Font.** The subset is 115,608 bytes. Chrome `CSS.getPlatformFontsForNode` reports only "ConwebSans Variable" (no fallback) for the new caption, `.consultant__notice`, `.trust-metrics__notice`, `.consultant__role` and the `h2`. I could not run the offline cmap check for the full source again (python brotli is unavailable for WOFF2).

### Other checks

- 0 page errors and 0 console errors across all 6 engine/width runs.
- Not covered: full suite, typecheck and build (root), Firefox and WebKit PDF rendering, and physical devices (the 21 existing limits remain untested).

