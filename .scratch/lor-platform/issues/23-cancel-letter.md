---
id: 23
title: Cancel a letter from history (politician only), number kept and marked Cancelled
status: in-review
priority: P3
depends_on: [20]
ext_deps: [P8 (cancel)]
owner: agent
spec_ref: S7, spec §5 (letter number), Q6
---

## Goal
The politician can cancel a letter. The number is kept and shown as Cancelled, and is never issued again.

## Acceptance criteria
- [ ] A Cancel action on an approved or issued letter in the politician's history view only.
- [ ] A reason is required and the confirmation states that the weekly slot and the once-per-term record will be returned (default Q6).
- [ ] After cancelling, the letter shows Cancelled, keeps its number, has no Print button for the PA, and the quota counter on the queue goes up by one.
- [ ] The PA has no Cancel control, and the server refuses the PA's call.
- [ ] A cancelled letter cannot be un-cancelled from the screen.

## Test plan
Playwright on mocks: cancel, check the history, check the PA's Approved list, check the quota counter.

## Out of scope
Never reusing the number (P8, V7). The public QR check page (V7).

## Notes
Marked `DEFAULT pending client answer Q6`.

## Review summary

In the politician's History (`/history`), every approved or issued letter has a "Cancel letter" button beside its status. It asks for a reason (at least 3 characters) and says plainly that the number is kept and never used again, this week's slot and the person's once-per-term record are given back (default Q6), and it cannot be undone here. After cancelling, the row shows Cancelled with its number, the button is gone, the Approvals quota counter goes up by one, and the PA's Approved list shows Cancelled with no Print button (all tested, including across both roles in the browser). The PA's History has no Cancel control, and the server refuses a PA's cancel call with 403 and a second cancel with 409 (both tested against the mock; the real server needs the same, which is for Pranush's endpoint).

While doing this I found and fixed a bug in my ticket 20 work: a real letter number such as `Lr.No. MOCK-0001/Dt.30.12.2026` cannot wrap, so a History row containing a letter pushed the table wider than the page, and on a phone the Status column and Cancel were cut off. My earlier History screenshots had no letters in them. The History table now wraps the number and the phone layout moves the date and details under the name. New browser tests check a History page that contains a letter at 360 px and 1280 px: no sideways scrolling, and no button off screen.

Checks run on 30 Dec 2026: `npx tsc -b` clean; `npx vitest run` 24 files, 237 tests passed; `npm run lint` 0 errors; `npx playwright test` 24 passed; screenshots at 360 px and 1280 px reviewed.

## Verification (30 Dec 2026)

Every acceptance criterion was checked (5 in all): PASS 4, PASS (mock only) 1. Full table: `.scratch/lor-platform/verification-2026-12-30.md`.

Status stays In Review; only Sahith moves it to Done.
