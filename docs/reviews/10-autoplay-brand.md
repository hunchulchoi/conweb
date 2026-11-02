# 10 — Review autoplay + CONWEB logo/favicon (independent read-only review)

Date: 2026-11-02 · Task: task_5f58c262c519 · Scope: `Reviews.tsx`, `reviews.css`, `reviews.autoplay.test.tsx`, `BrandLogo.tsx`, `brand.css`, `Header.tsx`, `Footer.tsx`, `public/brand/*.svg`, `public/favicon.{svg,ico}`, `favicon-32.png`, `apple-touch-icon.png`, `index.html` icon links.

## Verdict

**Final (18:20): Approve — no open blockers.** M1 fixed; coarse-pointer hover bug (found by root on WebKit iPhone 13) fixed; image 34 portrait integrated with license/source record. Low items L1–L6 remain optional. Live browser re-check of the rebuilt bundle is root's. See *Final follow-up* at the end.

Original verdict (18:09): **Approve with one should-fix (Medium).** Autoplay core (5 s advance, end→start wrap, hover/focus/touch/wheel/key/manual pause, reduced-motion, tab-hidden, offscreen, print, StrictMode cleanup, empty/single/non-overflow teardown, aria-live off only while auto-playing) is correct by code reading and covered by tests. Logo/favicon assets are font-independent outlines, theme via `currentColor`, and icon links are complete. One functional gap: arriving at `#reviews` via the header/footer/mobile menu permanently pauses autoplay.

## Proof basis

| Kind | Result |
|---|---|
| Code reading | All scoped files, plus `App.tsx` hash-focus logic and `global.css` `.brand` rules. |
| Targeted tests | `npx vitest run src/features/home/reviews.autoplay.test.tsx src/features/home/reviews.test.tsx` → 2 files, 21 tests passed (18:09). Full suite/build not run (root owns). |
| Preview asset hash | `http://127.0.0.1:4173/` serves `assets/index-D4NFfrbm.js`; sha1 `3820a388…` identical to `dist/`; dist built 18:06:50, after last scoped source edit (18:05:01); bundle contains `reviews__playback` and `brand-logo__mark`. So preview = current source. |
| Browser | **Not performed.** `terminal-browser` cannot open in this terminal (needs Ghostty/kitty graphics); no Playwright installed. No browser claims below — root browser pass still needed. |
| Raster icons | ICO decoded (16 + 32 PNG entries), 32 PNG, 180 apple-touch upscaled and inspected visually. |

## Findings (severity-ranked)

### M1 — Menu/hash navigation to `#reviews` permanently pauses autoplay (should-fix)
- `App.tsx:17-18` (and click handler ~L27-28) programmatically `focus()`es the section's `h2` on hash navigation.
- `Reviews.tsx:284` `h2 tabIndex={-1}` sits inside the `<section>` whose `onFocusCapture` (`Reviews.tsx:268`) calls `setPaused(true)` — sticky, no resume on blur.
- Effect: anyone using header/footer/mobile-menu "후기" lands on a carousel that never auto-advances; button shows "자동 재생". Primary navigation path, not an edge case.
- Fix: scope the pause-on-focus to the carousel (track + `.reviews__navigation`), e.g. move `onFocusCapture` to a wrapper around track/controls, or ignore focus whose target is the heading.
- Test gap: no test for programmatic heading focus; add one alongside the `focus` case in `reviews.autoplay.test.tsx:181`.

### L1 — Keyboard user who starts playback re-pauses on Tab away
- `Reviews.tsx:271-275`: every keydown in the section except Enter/Space on `.reviews__playback` pauses, including Tab/Shift+Tab. After activating "자동 재생" with keyboard, the next Tab (to arrows or out of section) pauses again, so a keyboard user can't leave with autoplay running.
- APG carousel treats focus-in as stop, so this is defensible; if intended, document it. Otherwise ignore `Tab` in the capture handler.

### L2 — Mouse-click "play" shows playing label while hover keeps it still
- After clicking the button the pointer is still over the section, so `hovered` blocks autoplay while the button reads "일시정지". Resumes on mouse-leave. Cosmetic state mismatch; acceptable per WCAG 2.2.2 hover pause.

### L3 — Light header gold differs from light export
- `BrandLogo` always uses `#c8a968` (header light + mobile menu); `public/brand/logo-full-light.svg` uses the darker `#b4975f` for light backgrounds. Logo is contrast-exempt, but brand color is inconsistent. Option: `.site-header--light .brand-logo { --brand-accent: #b4975f; }`.

### L4 — Export SVGs use a `title=""` attribute instead of a `<title>` element
- `public/brand/logo-full-{dark,light}.svg` root: `role="img" aria-label="CONWEB" title="CONWEB"`. `aria-label` covers the name; `title` attribute is non-standard on `<svg>` and does nothing for tooltips. Replace with `<title>CONWEB</title>` child or drop.

### L5 — 16 px ICO inner arch blurs
- 16 px entry: outer arch + gold corner + baseline read clearly; thin inner arch/diagonal become grey noise. Still recognizable. 32 px and 180 px are clean.

### L6 — Single-card SR text phrasing
- `Reviews.tsx:327` announces "후기 N번부터 N번까지 표시 중" when start = end. Minor; could branch to "후기 N번 표시 중".

## Checklist results

**Autoplay** — 5 s `setInterval` (`Reviews.tsx:203-214`); step = card width + `columnGap`, clamped to `maxScroll`; at end (`>= maxScroll-1`) wraps to 0 ✔. Pauses: hover (temporary, fresh interval on leave) ✔, focus/touch/wheel/key/arrow/card "더 보기" (sticky) ✔, explicit button with pointer-intent handling so focus-on-mousedown doesn't flip state ✔, keyboard Enter/Space play while focused on button ✔. Suspends: reduced motion (initial + live; live-on sets sticky pause, live-off requires explicit play) ✔, `visibilitychange` ✔, IntersectionObserver offscreen (+ scroll/resize fallback) ✔, `beforeprint`/`afterprint` + `print` media ✔. Cleanup of all listeners/observer/interval ✔; empty items → empty state, no track, no timer ✔; single/non-overflow → no controls ✔. Counter `role="status"` with `aria-live="off"` only while autoplay eligible ✔. Mobile menu `inert` doesn't stop the timer behind the overlay — harmless (content hidden from AT).

**Logo** — `BrandLogo` mark `aria-hidden`, wordmark is real text, dot `aria-hidden` → header link name stays "CONWEB 홈" (existing app tests rely on it) ✔; mobile-menu `.brand` reads "CONWEB" ✔. Colors via `currentColor`: dark hero header (inherits light), `.site-header--light` (navy), footer (white, accent `#d2b77f`) ✔. `brand.css` selectors (0,2,0) override legacy `.brand span { color: gold }` (0,1,1) ✔.

**Assets** — Export SVGs: no `<text>`/`font-family`; wordmark outlined via fontTools from local Pretendard (`scripts/build_brand_logos.py`) ✔. `favicon.svg` self-contained (own navy rect, no font) ✔. ICO = 16+32 PNG, `favicon-32.png` 32×32, `apple-touch-icon.png` 180×180 ✔. `index.html`: SVG `sizes="any"`, PNG 32, ICO `16x16 32x32`, apple-touch 180 ✔.

## Not covered / pending
- Live browser verification (hover, focus ring, print preview, 16 px tab rendering) — root.
- Full suite, typecheck, build — root (Luna typecheck + home observer expectation pending there).
- Image 34 (suit + tablet) — not reviewed here. Coordinator update 09:10Z: root sourcing licensed Pexels stock (`consultant-suit-tablet.webp`, 1200×1800) being integrated by another worker; portrait source/crop confirmation is out of this review's scope and still open.

## Final follow-up (2026-11-02 18:20, task_6fb921780d54)

Scope: only the M1 fix, the coarse-pointer hover fix, and the image 34 portrait. No new audit; full suite/build not re-run (root owns).

| Item | Status | Evidence |
|---|---|---|
| M1 heading focus pauses autoplay | **Fixed** | `onFocusCapture={() => setPaused(true)}` moved off `<section>` onto the track (`Reviews.tsx:306`) and `.reviews__navigation` (`Reviews.tsx:323`); `h2 tabIndex={-1}` now outside both. Test `programmatic section heading focus leaves eligible autoplay running` (`reviews.autoplay.test.tsx:200`); `control focus` case added to the sticky-pause table. |
| Coarse-pointer hover (root repro: WebKit iPhone 13, `(hover: hover)` false but tap-generated `mouseenter`/CSS `:hover` → `hovered` stuck true, playback never advances) | **Fixed** | `onMouseEnter` sets `hovered` only when `matchMedia("(hover: hover)")` matches (`Reviews.tsx:270-272`); a `change` listener clears `hovered` if hover capability goes away (`Reviews.tsx:156-157,172,196`). No CSS `:hover` rule participates in pause logic (`reviews.css` has no hover-based state). Test `touch-generated mouseenter does not block explicitly restarted autoplay` (`reviews.autoplay.test.tsx:181`). |
| Targeted tests | Pass | `npx vitest run src/features/home/reviews.autoplay.test.tsx src/features/home/expertise.test.tsx` → 2 files, 22 tests passed (18:18:39). |
| Preview = current source | Yes | `Reviews.tsx` mtime 18:17:24, test 18:17:15; `dist/index.html` built 18:18:28. `http://127.0.0.1:4173/` serves `assets/index-ByGAw5jQ.js`, sha1 `373a354e…` identical to `dist/`; bundle contains `(hover: hover)`. |
| Image 34 portrait | **Integrated** | `public/media/consultant-suit-tablet.webp` 1200×1800, 69,460 B, served 200 with same length. Source recorded in `docs/ASSETS.md:35-38`: Pexels 9304686 "Woman Wearing Beige Blazer Holding a Tablet Computer" by Mikhail Nilov, Pexels License, stock photo, not AI-generated, no semantic edits, no endorsement implied. `ConsultantProfile.tsx:9-10`: explicit `width`/`height`, lazy, Korean alt, caption "스톡 이미지 · 예시 프로필과 무관"; profile itself labelled "가상 인물 · 예시 프로필". Crop `aspect-ratio: 4/5; object-fit: cover; object-position: 50% 25%` (`expertise.css:13`), not overridden in the ≤767px block → same crop desktop and mobile. |

Remaining (not blockers): L1–L6 above (optional); live browser check of the rebuilt bundle on the touch device and the portrait crop at desktop/mobile widths — root.
