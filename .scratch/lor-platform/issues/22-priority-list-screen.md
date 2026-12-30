---
id: 22
title: Priority list screen (both roles view, politician removes an entry)
status: in-review
priority: P2
depends_on: [15]
ext_deps: [P6 (priority list)]
owner: agent
spec_ref: S7, spec §6
---

## Goal
Show who was carried over because the quota ran out, in the order they arrived, and let the politician remove an entry.

## Acceptance criteria
- [ ] A list of carried-over requests in order of arrival, with name, masked Aadhaar, category, original request date and the week they were carried from.
- [ ] Visible to both roles; only the politician sees a Remove control.
- [ ] Remove asks for a reason and for confirmation; the server records it.
- [ ] Empty state when there are none.
- [ ] A removed entry disappears from the list and from the top of the queue.

## Test plan
Playwright on mocks for both roles. PA role sees no Remove control.

## Out of scope
The weekly reset that creates the list (P6).

## Notes
Depends on Q1 (quota separate from eligibility) or the list would never contain anyone.

## Review summary

Built one Priority list screen used by both roles (`/pa/priority` and `/priority`). It lists carried-over requests in the order they arrived, with order number, name, masked Aadhaar, category, the date requested, and "Carried from the week of". Only the politician's version has Remove, which asks for a reason (at least 3 characters), says the request goes back into the normal queue (the default for client question X11), and refreshes both the list and the queue. A removed entry no longer shows "Carried over" or sits at the top of the queue (tested).

The contract has no "carried from" field, so that column is the Monday of the week the request was entered. That is right for a request carried once; if the client wants it carried several weeks, the server needs to send the week, which is a question for Pranush.

On a phone the table used to hide Remove (and the Lists Edit, Remove, Confirm and Reject buttons) off to the right, so on small screens the secondary columns are hidden and their details sit under the name. Both the Priority and Lists browser tests now assert that no button is off screen at 360 px.

Checks run on 30 Dec 2026: `npx tsc -b` clean; `npx vitest run` 18 files, 195 tests passed; `npm run lint` 0 errors; `npx playwright test` 18 passed. One note: `App.test.tsx` timed out once while the machine was busy, then passed alone and on the next full run.

## Review follow-up (30 Dec 2026)

A fresh-context review pointed out that the "Carried from the week of" column was wrong whenever the politician changes the week's start day in Settings: I always counted weeks from Monday, and the PA cannot read Settings to know better. A wrong date is worse than none, so I removed that column. The list still shows order of arrival and the date each request was entered. To get it back properly the server needs to send the week a request was carried from; that is a contract gap for Pranush (add a field to the request or the priority entry). Tests updated; the Monday helper and its tests are gone.

## Verification (30 Dec 2026)

Every acceptance criterion was checked (5 in all): PARTIAL 1, PASS 4. Full table: `.scratch/lor-platform/verification-2026-12-30.md`.

Not fully met:
- Criterion 1 (PARTIAL): Live: shows order, name, masked Aadhaar, category, darshan date and requested date. There is no "week carried from", on purpose: it needs a server field. Ticket 38.

New Backlog ticket: 38.

Status stays In Review; only Sahith moves it to Done.
