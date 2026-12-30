---
id: 17
title: Carried-over request: PA confirms a new darshan date before it can be approved
status: in-review
priority: P2
depends_on: [12, 15]
ext_deps: [P6 (carry-over)]
owner: agent
spec_ref: S3, S5, Q3
---

## Goal
A request that was carried over from last week may have a darshan date that has already passed. The PA confirms a new date before the politician can approve it (default for Q3).

## Acceptance criteria
- [ ] In the PA's view, carried-over requests whose date has passed (or soon will) are marked "Needs a new date".
- [ ] The PA can set a new darshan date (and accommodation dates) on such a request; nothing else on it can be edited.
- [ ] In the politician's queue, such a request shows "Waiting for a new date" and the Approve button is disabled.
- [ ] After the PA confirms a date, the request becomes approvable and keeps its priority position.
- [ ] The change of date is recorded by the server in the audit log.

## Test plan
Playwright on mocks across both roles.

## Out of scope
The carry-over logic (P6). Overriding the rule if the client answers Q3 differently; this ticket then changes.

## Notes
Marked `DEFAULT pending client answer Q3` in code.

## Review summary

On the PA's Priority list, a carried-over request whose darshan date has passed is marked "Needs a new date" and has a "Set new date" button. The dialog asks for the new darshan date (not in the past) and, optionally, the accommodation dates (both or neither, end not before start; the saved ones are kept unless changed). Nothing else on the request can be edited. The politician sees the same request marked "Waiting for a new date" with no button, and the Approve button was already disabled for it in the queue. After saving, the request leaves the "needs a date" state, keeps its place on the priority list (tested), and the politician can approve it (tested). The server records the change as `request.dates_confirmed`.

The Priority list now has a "Darshan date" column so the PA can see which date has passed. The badge wording changed from "Darshan date passed" to the wording in this ticket's criteria, and the ticket 22 test was updated to match.

Checks run on 30 Dec 2026: `npx tsc -b` clean; `npx vitest run` 23 files, 230 tests passed; `npm run lint` 0 errors; `npx playwright test` 21 passed (one test covers politician blocked, PA sets the date, politician can approve); dialog screenshot reviewed.

## Review follow-up (30 Dec 2026)

The review found my test "politician can approve after the PA confirms a date" would also pass if the date change did nothing, because the queue already shows a disabled Approve button. It now checks that Approve is enabled, clicks it, and checks the letter number appears and the request is approved.

## Verification (30 Dec 2026)

Every acceptance criterion was checked (5 in all): PASS 4, PASS (mock only) 1. Full table: `.scratch/lor-platform/verification-2026-12-30.md`.

Status stays In Review; only Sahith moves it to Done.
