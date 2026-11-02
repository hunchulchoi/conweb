# Checkpoint 2 contact — targeted re-review (P2-1, P2-2)

Scope: uncommitted diff on `feat/frontend-mvp` over baseline `47c5974`, limited to
`src/features/contact/ContactDemo.tsx`, `contact.test.tsx`, `contact.css`.
Full review: `docs/reviews/02-contact.md`. No re-audit of foundation, design or security.

## Verdict

| Area | Result |
| --- | --- |
| Spec (behavior) | **PASS.** P2-1 code fix is correct. P2-2 behaviors are covered. Email 254/255 boundary is covered. Focus offset is 3px. |
| Quality (tests) | **PASS with 2 test-strength follow-ups (P3).** The P2-1 regression test does not detect the bug. The URL no-leak assertion depends on test order. Neither is a product defect. |
| Commit now? | **Yes.** Best: apply the two small test edits below first (about 5 lines). Committing without them is acceptable, but then record them as checkpoint 3 item 1. |

## Verification (reviewer, this tree)

| Command | Result |
| --- | --- |
| `npx vitest --run` | 2 files, 20 tests passed |
| `npm run typecheck` | exit 0 |

Mutations ran on a scratch copy (`rsync` of the tree; working copy untouched), using the full suite unless noted.

| Mutation | Result |
| --- | --- |
| Revert P2-1 (`if (completed)` focuses on every mount) | **survives** (20/20). See R-1. |
| Same revert, with the R-1 test edit applied | killed |
| M1 remove `setCompleted(false)` from `updateField` | killed (program-prefill test) |
| M3 `console.log(draft)` on submit | killed (no-leak test) |
| `navigator.sendBeacon(...)` on submit | killed |
| M14 `history.replaceState(null, "", "?n=" + name)` on submit | **survives** in the full suite. Killed when the no-leak test runs alone (`-t "makes no transmission"`). See R-2. |

## Checklist

| Item | Result | Evidence |
| --- | --- | --- |
| Completion focus only on successful-submit transition | ✓ | `ContactDemo.tsx:28,33-36,79`: `completionFocusPending` is set only in `handleSubmit` after validation passes, and cleared in the effect. Remount reads `false`, so there is no focus steal. This follows the `resetFocusPending` pattern. |
| Policy/home/program return doesn't steal focus | ✓ code, ✗ test | The code is correct (mutation with the fixed test: killed). The test does not prove it (R-1). |
| `updateField(program)` after completion → form, values kept | ✓ | New test `contact.test.tsx:183-205` checks every field and that the submit button is back. Kills M1. |
| No-leak: console / beacon / XHR / storage / fetch / URL | ✓ console, beacon, XHR, storage, fetch; ⚠ URL | `contact.test.tsx:208-236`. Spies are restored, and the `sendBeacon` descriptor is restored or deleted. The URL check is order-dependent (R-2). |
| 255 email boundary | ✓ | `contact.test.tsx:47,51`: a 255-character address is rejected and a 254-character address is accepted (`validation.ts:16`, `> 254`). |
| Completion focus outline offset 3px | ✓ | `contact.css:176-177`, `3px solid` with offset `3px`. |

## Remaining actionable items (non-blocking, P3)

### R-1 The P2-1 regression test checks a detached node

`contact.test.tsx:115-142` keeps `done` from before navigation. Home remounts `ContactDemo`, so `done` is detached, and `expect(done).not.toHaveFocus()` (lines 129, 134, 139) is always true. Reverting the fix still passes.

Fix: query the node again after each return, for example:

```ts
expect(screen.getByText("데모 입력 확인이 끝났습니다. 실제 상담 신청은 접수되지 않았습니다.")).not.toHaveFocus();
```

Verified: with this change the test fails on the reverted code and passes on the current code.

### R-2 The URL no-leak baseline is captured after earlier tests may have polluted it

`contact.test.tsx:216` reads `window.location` at the start of the test. jsdom's location persists across tests in the file. If submit wrote `?n=…`, earlier submit tests have already set it, so the baseline equals the polluted value and the assertion passes. The test kills the mutation only when run alone.

Fix (either one):
- Assert absolute values instead of a captured baseline: `expect(window.location.search).toBe(""); expect(window.location.hash).toBe("");`. The test already does this for `hash` at line 141.
- Or call `window.history.replaceState(null, "", "/")` at the start of the test (or in `beforeEach`) before capturing the baseline.

## Not re-raised

N1–N4 and N6–N10 from `02-contact.md` are unchanged and remain optional. N5 (offset 4px) is fixed.
