# CONWEB final verification record

Date: 2026-11-02. Scope: 병·의원 개원 컨설팅 frontend MVP, including scrollable reviews, restrained infographic icons and scroll-triggered animation. Original medical implementation commit: `360c6bc`; reviews/icons checkpoint: `9803f6c`. Local production preview: http://127.0.0.1:4173. No live inquiry service.

## Final follow-up: trust content and case studies (CONWEB-30–32)

Current tree after review autoplay, branding and the suit-and-tablet image: 67/67 tests passed; typecheck and production build passed. Built assets are 76.56 kB gzip JavaScript (`ByGAw5jQ`) and 7.00 kB gzip CSS. Earlier counts below remain checkpoint-specific history.

## Review autoplay, branding, and suit-and-tablet photo follow-up

Coordinator-verified automated checks: 67/67 tests passed; the two focused review test files contain 24 passing tests. Typecheck and production build passed. In Chrome, autoplay movement, hover pause/resume, keyboard interaction, and reduced-motion behavior passed at 390 px; the responsive layout/no-overflow matrix passed at 320, 390, 768, 1024, and 1440 px with no page errors. WebKit iPhone 13 emulation passed hash-triggered auto advance, tap-to-pause, and explicit tap-to-play; it reported no hover media query with CSS hover available. The earlier timeout came from the QA harness preserving a paused state while navigating to the same hash; the run was fixed by starting from the page root. Physical-device coverage remains open under CONWEB-21. The portrait uses the licensed Pexels 9304686 photograph by Mikhail Nilov, locally encoded to 1200×1800 WebP (quality 82, 69,460 bytes), with a 4:5 crop at `50% 25%` on desktop and mobile. It is stock photography and does not depict or endorse the fictional consultant. Screenshots: `output/playwright/autoplay-brand/suit-tablet-mobile.png` and `output/playwright/autoplay-brand/suit-tablet-desktop.png`. All six icon URLs returned HTTP 200 with the expected image content types. See `docs/reviews/10-autoplay-brand.md` for the independent code review and its recorded scope.

The home page now has eight sections: four one-time demo metrics (three animated quantities and one static 1:1 ratio), an illustrative consultant profile with a licensed local portrait, and three case-study reviews. The case cards show specialty, region, preparation period and outcome; example feedback is labeled. The review counter uses a 50% visible-card threshold and falls back to the most visible card.

Chromium, Firefox and WebKit viewport emulation at 320, 375, 390, 768, 1024, 1280 and 1440 px showed no horizontal overflow and no page errors. The authoritative interaction runs are `output/playwright/ux-followup/{chromium,firefox,webkit}-controls.txt`: Home/End, counter movement, boundary focus, no vertical jump, expansion, print bodies, menu focus return and policy draft retention passed at 390 and 1440 px. `chromium.txt` contains an early control sample taken before the scroll settled; use the controls file for those results.

`output/playwright/ux-followup/motion-portrait-print-final.txt` records one-time counting, live reduced-motion behavior, the static ratio, portrait dimensions and crops (390 px 4:3, 1440 px 4:5, `50% 25%`), print visibility and zero page errors. These are browser viewport emulations, not physical-device checks. Firefox was restored for this run; physical devices remain untested, so CONWEB-21 remains open. No deployment success is asserted by this follow-up.

Claude's final [independent review](reviews/09-trust-case-studies.md) approves the current implementation with no blockers; the print, ratio and portrait findings are resolved. The optional one-frame entrance flash on a large scroll jump remains a polish note.

## Automated checks

| Check | Result |
| --- | --- |
| `npm test -- --run` | 5 files, 42 tests passed |
| `npm run typecheck` | Passed |
| `npm run build` | Passed; static output in `dist/` |
| `npm audit` | 0 vulnerabilities |
| Production JS | Approximately 73.68 kB gzip |

Tests cover validation boundaries, menu focus and background isolation, program selection, inquiry memory state, policy round trips, completion and reset behavior. These do not claim exhaustive browser coverage.

## Production Lighthouse

Local mobile-emulation run, final built app:

| Performance | Accessibility | Best practices | SEO |
| --- | --- | --- | --- |
| 100 | 100 | 100 | 100 |

Latest scroll-motion measurement: LCP 0.8 s; CLS 0; total blocking time 30 ms; initial transfer approximately 663 KiB. Artifact: `output/qa/lighthouse-scroll-motion.json`, Lighthouse 13.6.0. The table reports the four standard categories; the additional experimental agentic-browsing category is 50. Earlier checkpoints: `output/qa/lighthouse-scroll-icons.json` and `output/qa/lighthouse-final-mobile.json`. Scores describe local runs, not a guarantee for production hosting or all devices.

## Browser layout and motion

- Root Chromium measurements at 320, 375, 390, 768, 1024, 1280 and 1440 px: no page or text horizontal overflow. Program photos retain a 2:1 ratio; desktop program choices remain compact.
- Three diagrams are present: five-part opening blueprint, location-comparison framework and four-stage roadmap. Each has semantic text, visible labels and mobile layouts.
- Delayed blueprint nodes: effective opacity is 0 at 295 ms and approximately 0.05849 at 305 ms. The stagger no longer flashes before its delay.
- Claude independently verified Chromium and WebKit layout, photo ratios, connectors, 14 px or larger diagram labels, reduced motion, print visibility, animation cleanup and IntersectionObserver/WAAPI fallbacks.
- Final native WebKit captures: `output/qa/final-webkit-desktop.png` (1440×1000 viewport) and `output/qa/final-webkit-mobile.png` (iPhone 13 emulation). These are emulations, not physical devices.
- Root geometry and timing evidence: `output/qa/final-layout-and-stagger.json` and `.txt`.

## Final mobile user flow

Chromium, 390×844, reduced motion enabled. Structured result: PASS, with zero running decorative animations longer than 1 ms, page errors, non-GET requests or local/session-storage entries.

Verified program prefill → invalid submission and first-error focus → sample input → privacy page and return with draft retained → completion focus and unchanged URL → terms/home navigation without focus theft → another program preserving other inputs → reset and focus restoration → menu Escape and trigger-focus restoration.

All three reviews show “디자인 예시 후기”. Completion explicitly says “실제 상담 신청은 접수되지 않았습니다.” Synthetic values only were used. Evidence: `output/qa/chromium-reduced-motion-flow.txt`.

## Independent review and limits

Terra and Luna implemented the frontend. Claude reviewed the foundation, inquiry flow, integrated MVP and medical/infographic changes. Final targeted review [05-final-signoff.md](reviews/05-final-signoff.md) approves the photo-ratio and animation-delay fixes; both P2 findings in review 04 are resolved.

Firefox could not launch in this environment (“Could not find profile folder”), including with a fresh explicit profile. Firefox and physical-device testing remain unverified; Plane CONWEB-21 remains In Progress for that coverage. Automated accessibility results do not replace assistive-technology or physical-device testing.

Inquiry data stays in React memory, resets on refresh and is never submitted or persisted. Photos, program content, policies and reviews are illustrative. Real brand content, policy approval, API/mail/storage, hosting and domain setup are follow-up work.

Generated screenshots and machine reports are ignored local artifacts under `output/qa/`; this record and reviewer reports are versioned.

## Follow-up: review scrolling and infographic icons

Plane CONWEB-25 and CONWEB-26 track this user-directed change. Luna implemented the review track and focused behavior coverage; Terra implemented the icons, stylesheet specificity fix and Korean paragraph wrapping.

- Native horizontal overflow and scroll snap, with partial next-card visibility, previous/next buttons, actual scroll-edge disabled states, keyboard Left/Right/Home/End and reduced-motion-aware scrolling. Native scroll and resizing update the visible-range counter and controls. Nested review buttons retain their own keyboard behavior.
- Existing example labels and expand/collapse behavior remain. Empty and single-review states have meaningful behavior. Print styles show every review and its full body in normal document flow, hiding navigation.
- Thirteen decorative Solar Linear icons: five opening choices, four location criteria and four roadmap phases. Each is a local 24px SVG with consistent 1.5px artwork strokes, `aria-hidden` and `focusable="false"`. Source and CC BY 4.0 attribution are in `docs/ASSETS.md`.
- Root final production Chromium checks at 320/375/390/768/1024/1280/1440px passed: no page overflow, working native wheel/buttons/keys, real end boundaries and reverse navigation, preserved labels/expansion, no vertical page jump from navigation buttons, correct three-column number/icon/text grids and no page errors. Evidence: `output/qa/followup-chromium.txt`.
- Live 1440→390→1440 resizing preserves accurate end controls. Both reduced-motion and normal smooth navigation reach the actual boundary. Print emulation displays all three cards and full bodies with visible overflow and hidden controls. Evidence: `output/qa/followup-print-resize.txt`.
- Claude identified native disabled buttons losing focus at the boundary. Luna changed them to guarded `aria-disabled` controls. Root Chromium at 390 and 1440px verifies that focus stays on each boundary button, Enter/Space/click perform no movement there, and reverse navigation works. Evidence: `output/qa/followup-boundary-focus.txt`.
- Section screenshots: `output/qa/followup-{reviews,blueprint,location,roadmap}-{390,1440}.png`. Fixed header and floating CTA are hidden only during these detail captures so they do not cover diagram headings; the application is unchanged.
- Native WebKit full-page captures: `output/qa/followup-webkit-desktop.png` and `output/qa/followup-webkit-mobile.png`. These use desktop and iPhone 13 emulation, not physical devices.

Claude's independent [follow-up review](reviews/06-scroll-icons.md) approves the commit after rechecking the focus fix in Chrome and WebKit. Native wheel, emulated touch, keyboard navigation, print, reduced motion and all thirteen icons passed. Non-blocking follow-up: the visible-range counter includes any partially visible card, so at tablet/desktop widths it remains `01–03 / 03` even as the track moves; a 50% visibility threshold would make it a more useful position indicator. Minor review notes are preserved in the report.

## Follow-up: scroll-triggered page animation

CONWEB-27 adds one-time entrance animation to headings, introductions, rows, program choices/photos, infographic captions/items, roadmap steps, review cards and inquiry content. Staggers are capped at 240ms; text/cards move gently, photographs scale from 0.98, and connectors draw along their actual horizontal or vertical axis. Only opacity/transform animate, with no persistent hidden base CSS or scroll handler.

Terra implemented the scoped controller and cleanup; Luna added seven lifecycle/accessibility regressions. Full tests: 42/42 across five files. Typecheck and production build passed; no new dependencies, UI copy or font changes. The original Home reveal effect is replaced, avoiding duplicate observers for the same animation.

Root production Chromium evidence:

- At 390 and 1440px, a row progresses from opacity0 → approximately0.972 →1; after completion no transform remains. Vertical (1×32) and horizontal (64×1) connectors progress from collapsed to full scale. All sampled delays are within240ms with backwards fill only.
- Focus inside the inquiry form immediately cancels its entrance and restores opacity1. Live reduced-motion, beforeprint/print media and route teardown cancel owned animation. Cleanup removes all motion metadata; no active owned animations remain.
- No IntersectionObserver, no WAAPI, a throwing WAAPI and initial reduced motion all leave section text, rows and form visible, with zero page errors.
- Final review-card entrance has no vertical track overflow: 390px clientHeight/scrollHeight356/356; 1440px421/421. The original2px desktop overflow was fixed with a14px review-only offset.
- A normal wheel scroll through the entire page reaches every motion kind, with all3 about rows animated exactly once. Scrolling back and down again keeps their call count at1. No page width overflow or running animation remains at completion.

Artifacts: `output/qa/scroll-motion-browser.txt` and `output/qa/scroll-motion-walk.txt`. These use viewport emulation and controlled animation sampling; they do not claim physical-device coverage. Existing Firefox/physical-device limitations and the optional desktop review-counter polish remain unchanged.

Claude's independent [scroll-motion review](reviews/07-scroll-motion.md) approves the final source after Chrome/WebKit checks at390/1440px. Normal entry/completion, connector axes, final review geometry, reduced motion, print, focus/anchors, API fallbacks and route/program lifecycle passed. One non-blocking polish item remains: a large scroll jump can paint a newly entered element fully opaque for one frame before its fade begins. Anticipating entry with a small positive observer root margin is suggested as a follow-up. The review also records a pre-existing, out-of-scope FloatingInquiry failure when the IO constructor itself throws.

## Initial stage verification snapshot (2026-11-02)

The first actual push to `main` deployed successfully in [Forgejo Actions run
1](https://forgejo.dgst.me/choihunchul/conweb/actions/runs/1). At this snapshot,
the public site [conweb.devfor.link](https://conweb.devfor.link) served initial
main deployment revision `15e733bc56209811287823ddbc69a96c6bf212d5` as version
`stage` in `/version.json`. Portainer stack `conweb` (ID 60, endpoint 3 on the
local socket) was healthy as `conweb-web-1`, image
`conweb:sha-15e733bc5620-stage`.

Root's public HTTPS preflight returned HTTP 200 for `/`, `/privacy`, `/terms`,
`/healthz`, and `/version.json`; the version matched `stage` and the full SHA.
Hashed JavaScript and CSS assets returned 200 with immutable caching, the hero
media and WOFF2 font returned 200 with expected bytes, and a missing asset
returned 404. The Docker Node 22 build passed 42/42 tests and verified a
non-root read-only runtime, SPA fallback, and health/version endpoints. The
deploy checks the running image ID as well as its tag and reported
version/revision.

Cloudflare ingress preserved the existing 41 rules and appended `conweb`; DNS
uses the existing tunnel. The repository-scoped runner with label
`conweb-stage-host` is active. See [deployment details](deployment.md) for the
release-tag deployment and verification steps. Existing Firefox and
physical-device coverage limitations above still apply. The inquiry form
remains a memory-only demo and does not submit or persist data.
