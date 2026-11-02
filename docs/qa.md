# CONWEB final verification record

Date: 2026-11-02. Scope: 병·의원 개원 컨설팅 frontend MVP, implementation commit `360c6bc`. Local production preview: http://127.0.0.1:4173. No live inquiry service.

## Automated checks

| Check | Result |
| --- | --- |
| `npm test -- --run` | 3 files, 30 tests passed |
| `npm run typecheck` | Passed |
| `npm run build` | Passed; static output in `dist/` |
| `npm audit` | 0 vulnerabilities |
| Production JS | Approximately 68.26 kB gzip |

Tests cover validation boundaries, menu focus and background isolation, program selection, inquiry memory state, policy round trips, completion and reset behavior. These do not claim exhaustive browser coverage.

## Production Lighthouse

Local mobile-emulation run, final built app:

| Performance | Accessibility | Best practices | SEO |
| --- | --- | --- | --- |
| 100 | 100 | 100 | 100 |

LCP 0.8 s; CLS 0; total blocking time 0 ms; initial transfer approximately 656 KiB. Artifact: `output/qa/lighthouse-final-mobile.json`. Scores describe this local run, not a guarantee for production hosting or all devices.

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
