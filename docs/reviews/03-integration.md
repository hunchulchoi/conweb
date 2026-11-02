# Checkpoint 3 — integrated home review (Claude, independent)

Scope: uncommitted tree on `feat/frontend-mvp` over baseline `022c743`. That means the home integration (hero, about, programs, process, reviews, contact, floating CTA), the header/App focus changes, Button, Policy, fonts/tokens, index.html, README, `_redirects`, and the contact test edits. Foundation and contact were settled in reviews 01/02. I re-ran their mutations only where the new code touches them.

Coordinator steering (03:59Z): the content will move to 병·의원 개원 컨설팅 in a later phase. So this is a **technical baseline review of the frozen source**. I did not judge generic or medical wording. I only checked that the current copy is not presented as a real claim.

## Verdict

| Area | Result |
| --- | --- |
| Spec (behavior) | **PASS.** Every listed behavior is present in source. Most are pinned by tests. Two visual spec deviations (P3-1, P3-2). |
| Quality (code/tests) | **PASS with P3 follow-ups.** No P1 or P2. Several spec behaviors have no test (P3-3). The URL no-leak assertion is only partly effective (P3-4). |
| Contact production code | **Unchanged from `022c743`.** `git diff --quiet 022c743 -- ContactDemo.tsx ContactDraft.tsx validation.ts contact.css src/content` returned exit 0. |
| Can the MVP commit? | **Yes.** No blocker. P3-1 and P3-2 are one-line CSS fixes and worth doing before commit. Everything else can be a tracked follow-up. |

## Verification (reviewer, this tree)

| Command | Result |
| --- | --- |
| `npm test -- --run` | 3 files, 24 tests passed |
| `npm run typecheck` | exit 0 |
| `npm run build` | exit 0. JS 204.97 kB (66.63 gzip), CSS 17.27 kB |
| `npm audit` | 0 vulnerabilities |
| fontTools cmap check, all `src/**/*.ts(x)` text vs `conweb-sans-subset.woff2` | 0 missing glyphs. Variable `wght` 45–930. Cormorant 500/600 are separate real faces (`usWeightClass` 500/600, files differ) |
| `grep` for `useNavigate`, `useSearchParams`, `history.`, `location.hash/search =`, storage, `console.`, `fetch(` in non-test `src` | no hits |

Housekeeping: my first `npx tsc -b` run created an untracked `tsconfig.tsbuildinfo`. It was not in the initial status. I deleted it. The working tree is otherwise as received, apart from this file.

Browser: my own Orca tab at `http://127.0.0.1:4173`, width 1311. I closed the tab afterwards. I did not touch the coordinator's page `845d0a49…`. Checked:
- `.hero__notice` computed style is 18px, margin-top 28px. The intended values are 13px and 48px (P3-1).
- At `#contact` the header CTA has `aria-current="location"` and a gold `underline` (P3-2).
- The floating CTA is removed while contact is in view.
- Fonts: Conweb Sans `loaded`, Cormorant 600 `loaded`, Cormorant 500 `unloaded` (it is never used).
- The focused `#contact-title` has `outline-style: none`, so headings do not show a focus rectangle.

Mutation tests ran on a scratch `rsync` copy, one at a time, with the full suite:

| Mutation | Result |
| --- | --- |
| M1 completion refocuses on remount (`completionFocusPending = useState(completed)`) | **killed** by the new requery test |
| M1b same mutation with the `022c743` contact test (stale `done` reference) | survives (24/24). Confirms the Terra fix was needed and works |
| M2 `window.history.replaceState(…"/?sent=1#done")` on submit | killed (2 tests) |
| M3 `useNavigate()("/?sent=1")` on submit | **survives** (P3-4) |
| M4 resize mobile-closed → desktop does not restore a selection | killed |
| M5 mobile accordion cannot close | killed |
| M5b desktop panel can be closed (drop `&& mobile`) | **survives** (P3-3) |
| M6 program prefill erases other fields | killed (6 tests) |
| M7 remove the `디자인 예시 후기` card label | **survives** (P3-3) |
| M8 / M8b floating CTA ignores contact/footer visibility, or ignores input focus | **survive** (P3-3) |
| M9 / M9b drop the contact CTA `aria-current`, or drop `contact` from scroll tracking | **survive** (P3-3) |
| M10 no heading focus in `ScrollToLocation` | killed (3 tests) |
| M11 `Button` loses its default `type="button"` | survives. Both current call sites pass `type` explicitly, so there is no live risk |
| M12 Policy “메인 복귀” goes to `/` instead of `/#contact` | **survives** (P3-3) |
| M13 unguarded `decodeURIComponent` | killed |
| M14 scroll reveal ignores `prefers-reduced-motion` | survives (P3-3) |
| M15 Escape does not restore trigger focus | killed |

## Spec checklist

| Requirement | Evidence |
| --- | --- |
| 6 sections + policy drafts | `Home.tsx:37-81`, `Policy.tsx`. Policy pages say “초안 … 최종 법률 문서가 아닙니다” |
| Local photo and fonts | `/media/hero-*.webp` via `<picture>`, `fetchPriority="high"`, `alt=""` (decorative). `tokens.css:41-44` `@font-face` with `swap`. Sources and license are in `docs/ASSETS.md` |
| Desktop list + visible detail; mobile accordion that can close all; resize restores selection | `Programs.tsx:52-63,90-94`; home.test M4/M5 killed |
| Program inquiry prefill keeps the other fields | `Programs.tsx:41` → `updateField` merge; M6 killed |
| Reviews expand; every card marked as an example | `Reviews.tsx:14,17-21`; data `label: "디자인 예시 후기"` ×3. Section note says these are not real customer reviews |
| Floating CTA hidden for contact, footer, menu, editing, keyboard | `FloatingInquiry.tsx:11-25`; browser confirms the contact case. No tests (P3-3) |
| Header: 4 links + contact CTA, contact active tracking | `Header.tsx:4-9,26,116`; browser confirms. No test |
| Repeated or malformed hash is safe; navigation focuses the heading | `App.tsx:12-20`; tests killed M10/M13 |
| Mobile menu focus, inert, Escape, resize | M15 killed. Resize-to-desktop focuses `.brand` because the trigger is hidden at desktop. Test updated |
| Completion focus fires once; no route focus stealing; no query/storage/console leak | M1/M2 killed. M3 survives (test gap only; production grep is clean) |
| Placeholder copy removed | No `Foundation` / `준비 중` / placeholder text. `준비하고 있습니다` appears only in the empty-array fallbacks (`Programs.tsx:115`, `Reviews.tsx:52`), which is allowed |
| No fake business/medical claims or metrics | No numbers, percentages, client names or outcomes. About, Programs, Process and Reviews are each labelled as 예시 |
| Button default type | `Button.tsx:2` defaults to `type="button"` |
| Circle arrows, panel radii | `.button__arrow` 28px circle. Outer panel radius 24 and inner 18 match DESIGN §radius |
| Reduced motion / effect-free visible content | Reveal returns early without IO or under reduced motion. `reveal-pending` is added only by JS, so content stays visible without the effect. Global reduced-motion rule neutralises the menu animation |
| Metadata / README / static fallback | Title, description and og say “프론트엔드 MVP 데모” (accurate). `public/_redirects` `/* /index.html 200`. README minor inaccuracy (nit N6) |

## Findings

No P1. No P2.

### P3 — worth fixing, non-blocking

**P3-1 Hero notice styling never applies (CSS specificity).**
`src/global.css:217` `.hero p:not(.eyebrow)` has specificity 0,2,1. It beats `src/features/home/home.css:43` `.hero .hero__notice` (0,2,0) and the mobile override at `home.css:348`.
- Repro: open `/` and inspect `.hero__notice`. Computed values are `font-size: 18px`, `margin-top: 28px`, colour `--text-on-dark-muted`. Intended: 13px, 48px (32px mobile), `--text-on-dark-secondary`.
- Fix: select it as `.hero p.hero__notice` in both places, or exclude it in the global rule (`.hero p:not(.eyebrow, .hero__notice)`).

**P3-2 Active header CTA pill gets a gold underline.**
`src/global.css:131` `.desktop-nav a[aria-current]` also matches the new `header-cta` link (`Header.tsx:116`). When contact is the active section, “문의하기” inside the pill button is underlined.
- Repro: scroll to `#contact` on desktop. The CTA computes `text-decoration-line: underline`, colour `rgb(180,151,95)`.
- Fix: `.desktop-nav a[aria-current]:not(.header-cta)`, plus a pill-appropriate active state if one is wanted.

**P3-3 Spec behaviors without a test.**
Each mutation below survives the full suite:
- floating CTA hiding: M8, M8b. `FloatingInquiry` has no test at all.
- contact `aria-current` and its tracking: M9, M9b.
- policy return to `/#contact`: M12. The test asserts only the completion text, not the hash or heading focus.
- desktop panel cannot collapse: M5b.
- example label on every review card: M7.
- reduced-motion reveal guard: M14.

Suggested minimum: one `FloatingInquiry` test (focus an input → CTA gone; open menu → CTA gone). Assert `상담 문의` heading focus after “메인 복귀”. A desktop click on the already-selected program keeps `aria-expanded="true"`. `getAllByText("디자인 예시 후기")` has length `reviews.length`.

**P3-4 The clean-URL assertion only catches direct `window.history` writes.**
`contact.test.tsx:226-227` asserts `window.location.search/hash` under `MemoryRouter`. Router navigation never touches `window.location`. M2 (direct history write) is killed. M3 (`navigate("/?sent=1")`, the more idiomatic React regression) survives.
- Fix: render a tiny `useLocation()` probe inside the `MemoryRouter`, or use `createMemoryRouter` and check `router.state.location`. Assert `search === ""` and `hash === ""` after submit.
- Production is clean today: no router or history writes in `src`.

**P3-5 (plausible; needs a browser check) Fixed mobile CTA can fully hide keyboard focus.**
At ≤767px, `.floating-inquiry` (`home.css:414`) is a full-width fixed bar about 56px tall plus 16px offset. Nothing sets `scroll-padding-bottom`. When focus moves by keyboard to an element just below the fold (review toggles, a program's inquiry link), the browser scrolls it to the bottom edge, where the bar can cover it entirely. That would fail WCAG 2.2 SC 2.4.11 (Focus Not Obscured).
- Fix: `@media (max-width: 767px) { html { scroll-padding-bottom: 96px; } }`.
- Desktop is lower risk: the bar is a small corner pill, and partial overlap is allowed.

### Nits (optional)

- **N1** `global.css:366` `body { overflow-wrap: anywhere }` applies everywhere. DESIGN §typography scopes it to long strings such as e-mail. Globally it also lowers min-content widths in flex/grid layouts. The coordinator's matrix found no overflow, so this is not urgent.
- **N2** Programs desktop grid is fixed to three rows (`home.css:119` `repeat(3, auto)`, `:131` `grid-row: 1 / span 3`). `Program[]` is not limited to three, so a fourth program would be misplaced. Use `grid-row: 1 / span ${items.length}` via a CSS variable, or `1 / -1` with implicit rows.
- **N3** Dead or vestigial code: `.program-list`, `.program-mobile-detail` (`home.css:139,218`); review data fields `quote` and `attribution` are unused; `home.test.tsx` `getAllByText(...).length > 0` and `links[0]` date from duplicated mobile/desktop rendering.
- **N4** Two heading-focus code paths in `App.tsx` (click listener at `:21-32`, `ScrollToLocation` at `:11-20`). `hero__scroll` uses a raw `href="#about"` while every other in-page link uses `<Link>`. Using `<Link to="/#about">` would let the click listener go.
- **N5** `FloatingInquiry` stays hidden for good once the demo is completed. This is not in DESIGN's state list. Its `MutationObserver` on all of `body` runs on every keystroke (cheap, but the menu state could come from Header instead). On a direct load of `/#contact` the CTA renders for one frame before IntersectionObserver reports.
- **N6** README says to replace example copy in `src/content/site.ts`, but the hero, About rows and section intros are hard-coded in `Home.tsx` / `HomeSections.tsx`. README also does not name `public/_redirects`. Worth fixing during the medical-content phase.
- **N7** The Cormorant 500 `@font-face` is declared but never used. It is harmless (never downloaded).
- **N8** Scroll-reveal sections are `opacity: 0` until they intersect. That explains the coordinator's blank WebKit full-page capture, and it would also blank unrevealed sections when printing. Add `@media print { .reveal-pending { opacity: 1; transform: none } }`. Section screenshots, not full-page ones, are the right evidence.
- **N9** From the coordinator's Lighthouse run: add a static `public/robots.txt` (e.g. `User-agent: *` / `Allow: /`, no sitemap or domain). Today the SPA fallback serves HTML for `/robots.txt`.
- **N10** No `<noscript>` notice. Without JS the page is blank. This is acceptable for an SPA demo; mention it in README if no-JS matters.
- **N11** Desktop program choices use disclosure semantics (`aria-expanded`) but cannot collapse. That is acceptable. A tabs pattern would be more exact but is not required.

## Limitations

- Visual and responsive checks are the coordinator's. I did a few computed-style probes at one width (1311px) in Chromium only.
- In the Orca background tab, CSS `scroll-behavior: smooth` did not move `scrollY`. I used `scrollIntoView({behavior:"instant"})` for the contact probe. This is an artifact of the tab, not a product defect.
- P3-5 comes from reading the CSS. I did not reproduce it with a real keyboard on a mobile viewport.
- I did not check the licensing of new stock images for the next phase; they are not in this tree.
