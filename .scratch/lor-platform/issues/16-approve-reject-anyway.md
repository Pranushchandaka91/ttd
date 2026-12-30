---
id: 16
title: Approve, Reject and Approve anyway, with confirmation and the "slot already taken" conflict
status: in-review
priority: P1
depends_on: [15]
ext_deps: [P5 (approval transaction)]
owner: agent
spec_ref: S5, spec §4, user flow step 9, Q5
---

## Goal
The three decisions the politician can make on a request, handled safely, since a wrong tap on a phone issues a letter in his name.

## Acceptance criteria
- [ ] Approve: asks for one confirmation, then calls the server. It shows done only after the server confirms, and then shows the letter number.
- [ ] Reject: a reason is optional.
- [ ] Approve anyway (only on Not eligible requests): a reason is required and the button stays disabled until one is typed. The reason is sent to the server to be logged.
- [ ] Approve does not go past the weekly quota (default Q5). When the quota is zero, Approve is replaced by a message pointing to Settings.
- [ ] If the server returns `QUOTA_EXHAUSTED` or `ALREADY_DECIDED` (two approvals racing), the screen shows a clear message, refreshes the queue and does not pretend the approval succeeded.
- [ ] A double tap never sends two approvals (button disabled while the call is pending, plus an idempotency key if the contract defines one).
- [ ] Network failure leaves the request pending with a "try again" message.

## Test plan
Playwright on mocks for each decision and each error. A unit test for the double-tap guard.

## Out of scope
The approval transaction, the letter number and the PDF (P5, V6, V7).

## Notes
The riskiest UI in the project. Build against the fake approval from ticket 05, then re-test on real P5 in ticket 25.

## Review summary

Built Approve, Approve anyway (reason of at least 3 characters, as the server requires) and Reject. One idempotency key is made per dialog and reused on retry, the letter number is shown only after the server confirms, and a quota race or an already-decided request refreshes the queue with a clear message.

Checks run on 30 Dec 2026: `npx tsc -b` clean; `npx vitest run` 14 files, 135 tests passed; `npm run lint` 0 errors; `npm run build` ok with no mock markers in `dist`; `npx playwright test` 10 passed. A fresh-context code review found 7 important issues, all fixed with regression tests. Lighthouse accessibility 100 on a PA desktop screen and on the politician Approvals screen at phone width.

## Verification (30 Dec 2026)

Every acceptance criterion was checked (7 in all): PASS 7. Full table: `.scratch/lor-platform/verification-2026-12-30.md`.

New Backlog ticket: 35.

Status stays In Review; only Sahith moves it to Done.
