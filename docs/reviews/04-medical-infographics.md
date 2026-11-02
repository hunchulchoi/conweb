# 04 — Medical content, imagery, infographics and motion (final review)

Reviewer: Claude. Date: 2026-11-02. Tree: `feat/frontend-mvp`, base `057de56` plus the uncommitted medical phase (19 modified files, plus 3 new WebP files, `public/robots.txt` and `docs/qa.md`). The source was frozen during review and no source files were edited.

## Verdict

| Gate | Result |
| --- | --- |
| Spec | **PASS.** Medical copy, `siteCopy`, three infographics, imagery and licensing, and the motion plan all meet DESIGN §13. Contact changes are copy and placeholder only. |
| Quality | **BLOCK on two small P2s** (P2-1 image height, P2-2 stagger blink). Each is a one- or two-line CSS/JS fix. There is no P1. |
| Commit recommendation | Apply P2-1 and P2-2 in Terra's bundled fix, re-run `npm test -- --run` and `npm run build`, then check image geometry in a browser (expected values below) and commit. This review does not need to run again. P3s are optional. |

## Evidence (reviewer, this tree)

- `npx vitest run`: 3 files, **30/30 passed**. `npm run build` (`tsc --noEmit && vite build`) passed: JS 211.37 kB (68.25 kB gzip), CSS 22.28 kB. `npm audit --omit=dev`: 0 vulnerabilities.
- Production `vite preview`. Headless Chromium (cached build 1243) and headless WebKit 2370, driven by Playwright with an explicit `executablePath`, at widths 320, 375, 390, 768, 1024, 1280 and 1440:
  - `scrollWidth === viewport` at every width in both engines. No text node in the three infographics extends past the viewport.
  - The smallest non-eyebrow text inside the infographics is **14px** at 320 (`THE PLAN`; the mobile `li p` text is also 14px). Only the shared English `.eyebrow` labels are 11–12px. That global style was accepted earlier, and those labels repeat the Korean heading.
  - After a full scroll there are 0 visible reveal targets with opacity below 1.
  - Font coverage via CDP `CSS.getPlatformFontsForNode` on hero, about, blueprint, location, process, programs, reviews, contact and footer: only `ConwebSans Variable` (2523 glyphs) and Cormorant. **No system fallback**, so the regenerated subset covers the new copy.
  - Element screenshots of the three infographics in WebKit at 320 and 1280, reduced motion: readable, with the stacked mobile layout as designed.
- Fallback paths, checked in Chromium:
  - With `IntersectionObserver` deleted and `Element.prototype.animate` removed: no page errors, and all content is visible.
  - Reduced motion: 0 running animations longer than 1ms after a full scroll, and content is visible.
  - `emulateMedia print`: 0 hidden elements.
  - Navigating to `/privacy` 50ms after the blueprint reveal starts leaves `document.getAnimations().length === 0`. Cleanup cancels the animations and disconnects the observer.
  - The only opacity≠1 elements in these states are the two `[hidden]` inactive program panels, which are not rendered.
- Previous P3s from `03-integration.md`:
  - P3-1 is fixed: `.hero__notice` now computes to 13px with a 48px top margin (`global.css:217`).
  - P3-2 is fixed by `:not(.header-cta)` (`global.css:131`).
  - Mobile focus padding: `scroll-padding-bottom` was added (`global.css:370`).
  - `public/robots.txt` was added.
  - The README static-host and assets copy was updated, and `public/_redirects` is tracked.
  - P3-4 is fixed: `LocationProbe` (`contact.test.tsx:73,222,232`) asserts `/^\/$/` after submit, so the `/?sent=1` mutation would now fail.

## Spec checklist

| Item | Result |
| --- | --- |
| Medical copy across hero, about, programs, process, reviews, contact, footer and metadata | `siteCopy` (`site.ts:16-73`) is used by Home, HomeSections, Programs, Reviews, ContactDemo, Footer and Header. `index.html` matches `siteCopy.metadata`, and `App.tsx:37-42` syncs it at runtime. No old CONWEB or MVP strings remain beyond the brand mark. One leftover generic label is listed as P3-1. |
| Program ids, context and draft | The ids `diagnose`, `strategy` and `operations` are unchanged. The prefill, draft and selection tests pass. |
| No real hospitals, doctors, clients, financials or claims | A grep for counts, %, revenue, guarantee and rank words finds nothing in content. The location figure says “실제 분석 결과가 아닌 … 예시”. The reviews section description disclaims real customers. |
| Reviews marked as design examples | Every card has the label and attribution `디자인 예시 후기`, and a test asserts at least 3. |
| Photos | All are local, with descriptive alt text and an `예시 이미지 · …` caption. The three new files are in `docs/ASSETS.md` with the Unsplash License. Lazy loading and width/height attributes are set below the fold, and the hero is eager. **Sizing bug: P2-1.** |
| Contact production change | The `ContactDemo.tsx` diff contains only the eyebrow, title and description text plus the textarea `placeholder`. No validation, state or transmission changes. |
| Three infographics | Opening blueprint: 5 areas in an `ol` (`HomeSections.tsx:41-72`). Location framework: 4 lenses → comparison table (`Programs.tsx:131-158`). Opening roadmap: 4 phases with deliverables (`HomeSections.tsx:88-105`). All are HTML text inside `figure`/`ol`, with `.diagram-line` set to `aria-hidden`. They contain no scores, bars or percentages. |
| Motion | Hero image scales once and hero content enters in sequence (CSS). The about photo, diagrams, nodes and steps use WAAPI with transform/opacity only. The base style stays visible, reduced motion returns early (JS) and gets 0.01ms CSS animations, and print sets `animation: none`. **Stagger defect: P2-2.** |

## P2 — fix before commit

**P2-1 Editorial photos render 900px tall; CSS `aspect-ratio` is ignored.** The coordinator found this, and I reproduced it independently.
`home.css:467-472` sets `width: 100%` but not `height: auto`. The `height="900"` attribute therefore stays a definite height and overrides `aspect-ratio` (`home.css:475` 4/5, `:566` 16/8, `:728` 4/3).
- Measured in both Chromium and WebKit:
  - 1280: about photo 588×900, program photo 633×900, which leaves large grid gaps beside the program list.
  - 390: about photo 350×900, a tall strip where 4/3 was intended.
- Fix: add `height: auto;` to the shared `.about__photo img, .program-detail__photo img` rule.
- Expected after the fix: at 1280 the about photo is 588×735 and the program photo is about 633×317. At 390 the about photo is about 350×263.

**P2-2 Staggered nodes blink: they are visible during their delay, then snap to transparent.**
`Home.tsx:56-69` starts each node animation with `delay: index * 75` and the default `fill: "none"`. During the delay, each item shows at its base opacity of 1. When the delay ends it jumps to keyframe `opacity: 0` and fades in again.
- Measured in Chromium at 1280 with the animation clock paused: the 5th blueprint item has an effective opacity (including its parent figure's fade) of **0.95 at 295ms and 0.06 at 305ms**. This is a visible flash on blueprint items 3–5, location items, and process steps 2–4. Live sampling also showed items 2–4 at opacity 1 while `currentTime` was 0 with delays of 75, 150 and 225.
- Fix: add `fill: "backwards"` to that options object. This only applies while the animation is pending, so the base style stays visible without JS, IO or WAAPI.

## Coverage (meaningful, non-blocking)

- No test pins the stagger fill or image geometry. jsdom cannot measure either, so the browser check above is the right gate. I do not ask for more unit tests here.

## P3 — optional

1. `Programs.tsx:26`: the `이런 팀에게` label sits above the medical `audience` text (“…원장”). Suggest `이런 원장님께`; the coordinator has already queued this.
2. The blueprint connector is a single short line (`home.css` `.blueprint__center .diagram-line`) that stops before the list. A spine with five branches would read more like a hub, but this is decorative polish (the coordinator has noted it).
3. `Programs.tsx:15-16`: the `width="1200" height="900"` attributes are used for every program image, but `clinic-interior.webp` is 1600×1000 (`docs/ASSETS.md`). This is harmless once P2-1 lets CSS `aspect-ratio` win, but the attributes could come from the data.
4. At 320px the heading `같은 기준으로 살펴보는 입지` breaks mid-word (“살펴보 / 는”). Adding `word-break: keep-all` on the infographic headings would fix it.
5. At 320px the process markers (`home.css:777`, `margin-left: -56px`) sit flush with the viewport's left edge. They do not overflow, but there is no breathing room.
6. `home.test.tsx:136-171`: globals (`IntersectionObserver`, `matchMedia`) are restored without `try/finally`. A failing assertion would leak the mock into later tests in the file.
7. `docs/ASSETS.md` links raw `images.unsplash.com` files. Recording each photo's page URL and photographer would make licensing easier to trace.
8. `docs/qa.md` still says the full-integration results are pending. The coordinator should update it with final verification.

Not verified: Firefox (cannot launch in this environment), physical devices, and Lighthouse (owned by the coordinator).
