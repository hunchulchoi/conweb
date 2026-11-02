# Checkpoint 2 review — contact demo

Reviewer: Claude (independent). Branch `feat/frontend-mvp`, baseline `ee9266d`, uncommitted diff: `src/features/contact/*` (new), `src/App.tsx`, `src/pages/Home.tsx`, `src/test/app.test.tsx` (2026-11-02).
Inputs: `DESIGN.md` §4.7 and §5, `docs/implementation.md`, coordinator brief. Luna's `/tmp/conweb-luna-contact*.md` receipts were not used as evidence. Every claim below comes from the source, from re-running the commands, from probe tests or from mutation tests.

Out of scope and not flagged: full home sections, hero photo and font wiring, program CTA wiring (checkpoint 3), fixed CTA, and final visual QA of the full home page.

## Verdict

| Phase | Result |
| --- | --- |
| Spec compliance | **PASS.** Every listed requirement is implemented (matrix below). No P1. |
| Code quality | **PASS with 2 P2.** P2-1 is a small focus bug after completion plus route return. P2-2 is a test gap: three required behaviors have no tests, though the code for them is correct. Neither blocks. |
| Commit checkpoint 2 now? | **Yes.** Fix P2-1 as a ride-along before commit if Luna is still active (about 5 lines). Otherwise make it the first item of checkpoint 3. Add the P2-2 tests together with it. |

## Verification run (reviewer, this tree)

| Command | Result |
| --- | --- |
| `npx vitest --run` | 2 files, 18 tests passed |
| `npm run typecheck` | exit 0 |
| `npm run build` | JS 194.12 kB (64.08 kB gzip), CSS 10.10 kB, built OK |
| `npm audit` | 0 vulnerabilities |
| grep `src/`, `index.html` (non-test) for `fetch`, `XMLHttpRequest`, `sendBeacon`, `localStorage`, `sessionStorage`, `indexedDB`, `console.`, `mailto:`, `action=`, `method=`, `navigate(`, `searchParams`, `history.`, `cookie`, `analytics`, `gtag` | none |
| grep built `dist/assets/*.js` for `sendBeacon`, `XMLHttpRequest`, `localStorage`, `sessionStorage` | none |

Probe and mutation tests ran in a scratch copy outside the repo. The repo was not modified except for this file.

## Spec matrix

| Requirement | Status | Evidence |
| --- | --- | --- |
| name trim 2–30 | ✓ | `validation.ts:8,13`. Boundary tests for 1/2/30/31 and padded values. |
| phone: remove space/hyphen, 9–11 digits | ✓ | `validation.ts:9,14`. `\d` is ASCII-only, and the test rejects full-width digits. Tests for 8/9/11/12 digits. |
| email: trim, ≤254, no whitespace, one `@`, domain dot | ✓ | `validation.ts:15-20`. Tests for 254 accepted, 256 rejected, `a@b`, `a@@b.com`, inner space. |
| message trim 10–1000 | ✓ | `validation.ts:21`. Tests for 9/10/1000/1001. The textarea also has `maxLength=1000`. |
| optional program from shared list | ✓ | Options map `programs` from `content/site.ts` (`ContactDemo.tsx:159`). Empty value is valid. |
| consent unchecked, required, demo wording | ✓ | `ContactDraft.tsx:28`. Label says it is not real consent. Separate `/privacy` link. |
| no-transmission notice before inputs | ✓ | Exact DESIGN text at `ContactDemo.tsx:95-97`. The DOM order is tested. |
| submit text `데모 입력 완료 확인`, completion says no real consultation received | ✓ | `ContactDemo.tsx:101,202`. Exact DESIGN text. |
| validate on blur/submit, re-validate the edited field only, keep input | ✓ | `handleBlur`/`handleChange`/`handleSubmit`. Values are never cleared on error. The edit test kills mutation M5. |
| focus first invalid field, `aria-invalid`/`aria-describedby`, summary `aria-live` | ✓ | `ContactDemo.tsx:70-73,107-111,126-127`. Matches the coordinator's 390px browser check. |
| completion announced/focused; reset clears and refocuses | ✓ | `role="status"` + `tabIndex=-1` + focus effect. Reset test checks focus, empty value and unchecked box. |
| Context above routes; privacy/terms round trip keeps state; refresh resets | ✓ | Provider wraps `<Routes>` (`App.tsx:22`). State is `useState` only, so a reload resets it. Privacy round trip is tested. |
| program update keeps other fields and resets completion | ✓ (code) | `updateField` merges and calls `setCompleted(false)` (`ContactDraft.tsx:36-39`). Completion reset is untested (P2-2). |
| no network/mail/analytics/URL/console/persistent storage | ✓ | Greps above. `fetch`/`setItem` spies in tests. Form has `noValidate` + `preventDefault`, and no `action`/`method`. |
| no accidental default-button submit | ✓ | Every `Button` passes an explicit `type`. The only submit button is the final one. |
| layout 4/1/7, max 680, <1024 stacks, <768 single column | ✓ | `contact.css:4-9,18-24,179-191`. The gap is a clamp, not an exact column (nit N7). |
| H2 44 / 30 mobile, focus offset 3, double frame, `type=tel` + `inputMode=tel`, `autocomplete=off` | ✓ | `contact.css:10-13,86-92,18-24,35-43`. Attributes tested. |
| source/tests in `src/features/contact`, small App/Home integration, existing tests kept | ✓ | App adds the provider only. Home mounts the section and moves `id="contact"` from the placeholder span to the section, which is correct for `/#contact`. The `app.test.tsx` change only scopes the privacy link to the footer, because the contact section now has a second link with the same name. Both changes are fine. |

## P1

None.

## P2

### P2-1 Completion panel takes focus and scroll every time Home mounts

`ContactDemo.tsx:31-37` focuses the completion paragraph whenever `completed` is true **on mount**, not only when the state changes to completed. `completed` lives in Context above the routes, as the spec requires, so it survives navigation. The component remounts on every return to `/`.

Repro (confirmed with a probe test on the app tree):
1. Fill valid values and click `데모 입력 완료 확인`.
2. Click the footer `이용약관` link, then `CONWEB 홈`.
3. `document.activeElement` is the completion paragraph. In a real browser, `focus()` scrolls to the contact section. This overrides `ScrollToLocation`, whose effect runs first in the same commit. So "home" opens scrolled to the bottom, and links like `/#programs` from a policy page should end up at contact instead of the target. The hash case is inferred from the same mechanism and was not probed separately.

Fix: focus only on the change into completed. For example, set a local `focusCompletion` flag in `handleSubmit` and clear it in the effect, the same pattern as the existing `resetFocusPending`. Or seed a `useRef(completed)` at mount and focus only when the previous value was false. Add a regression test: complete, round trip through policy, then assert that focus is **not** on the completion paragraph.

### P2-2 Three required behaviors have no tests (the code for them is correct)

Mutation results (scratch copy, full suite):

| Mutation | Result |
| --- | --- |
| M1 remove `setCompleted(false)` from `updateField` (`ContactDraft.tsx:38`) | **survives** (18/18 pass) |
| M3 `console.log(draft)` on submit | **survives** |
| M14 `history.replaceState(null, "", "?n=" + name)` on submit | **survives** |
| M2 email limit 254→255 | survives (nit: no 255-character case) |
| M4 no first-invalid focus, M5 no re-validate on edit, M6 phone 12, M7 no name trim, M8 no reset focus, M9 `sessionStorage.setItem`, M10 program update wipes other fields, M11 `tel`→`text`, M12 completion wording, M13 no summary | killed |

The brief asks for proof of zero transmission/persistence and of the program-resets-completion rule. Today that proof comes only from source greps. Add:
- A test that completes the form, calls `updateField("programId", …)` through the existing `ProgramPrefill` helper, and asserts the form is back with all values intact.
- In the no-transmission test(s), also spy on `console.log/info/warn/error`, `navigator.sendBeacon` and `XMLHttpRequest.prototype.open`, and assert that `window.location.search`/`hash` (or the MemoryRouter location) are unchanged after a valid submit.

## Optional nits (do not block)

- N1 `ContactDemo.tsx:107-111`: the summary node stays mounted between invalid submits, so a second invalid submit is not announced again (probe: same node). Focus still moves to the first invalid field and its error is read, so this is minor. Remounting with a `key` per submit fixes it, and listing the failing fields would help further. `role="alert"` together with `aria-live="assertive"` is redundant.
- N2 `validation.ts:19` accepts `a@b..com`, `a@b.com.`, `.a@b.com`. These are allowed by the MVP rule in DESIGN, so this is noted only.
- N3 Name length counts UTF-16 units (`😀` = 2 and passes the 2-character minimum). This is a DESIGN-level choice.
- N4 `ContactDraft.tsx:8`: `programId: string`. Typing it as `ProgramId | ""` would make it impossible to prefill an id that is not in the shared list. Today `updateField("programId", "bogus")` is accepted silently and the select shows the placeholder.
- N5 `contact.css:177`: the completion focus outline offset is 4px. DESIGN §5 says 3px.
- N6 `contact.css:10-13` repeats the `.section-heading h2` clamp from `global.css:247-251`. Reuse the shared class or a token when checkpoint 3 adds `SectionHeading`.
- N7 `contact.css:7`: the gap `clamp(36px, 7vw, 96px)` approximates "1 column" (about 84–96px at 1200–1440px viewports). Confirm in checkpoint 3 visual QA.
- N8 The `Button` component (foundation) does not default `type` to `"button"`, so a future caller that forgets `type` inside a form would submit it. This is not a problem in the current diff.
- N9 There is no test for the terms round trip (only privacy) and no remount/refresh-reset test. Both behaviors are trivially true today.
- N10 The completion wrapper's `aria-live="polite"` mounts at the same time as its content, so it does not act as a live region. Focus plus `role="status"` already covers the announcement.

## Commit recommendation

Commit checkpoint 2. It is spec-compliant, there is no privacy or security issue, and verification is green. The preferred order is a quick ride-along from Luna that fixes P2-1 and adds the P2-2 tests (about 30 minutes), then commit. If that is not practical, commit now and track P2-1 and P2-2 as the first items of checkpoint 3.
