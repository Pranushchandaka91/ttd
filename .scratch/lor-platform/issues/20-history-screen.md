---
id: 20
title: History screen with filters and a per-person view
status: in-review
priority: P2
depends_on: [06]
ext_deps: [P7 (history endpoints)]
owner: agent
spec_ref: S7, spec §7
---

## Goal
Both users can find every request and every past letter.

## Acceptance criteria
- [ ] A history list showing every request with status (pending, approved, issued, cancelled, rejected, carried over), who entered it, who decided it and when, and the letter number if any.
- [ ] Filters: week, category, status and person.
- [ ] A per-person view showing every letter that person has received, with the term each belongs to.
- [ ] Paged, readable on desktop and phone.
- [ ] Every status, including old terms, can be found.
- [ ] Read-only for the PA; no edit controls for either role.
- [ ] Aadhaar masked.

## Test plan
Playwright on mocks with data in every status. Test each filter and the person view.

## Out of scope
Querying and indexing (P7). Cancelling a letter (ticket 23).

## Notes
Both roles can see history, per the spec.

## Review summary

Built one History screen for both roles (`/pa/history` and `/history`), read only. It lists every request, newest first, with the date entered, name with masked Aadhaar, category, status, who entered it, who decided it and when, and the letter number. Filters: a day in the week, category, status, and person. Picking a person (found by name) also shows every letter they have received with its term, and Clear takes it away. Paged at 25. On a phone the secondary columns move under the name. Tested with a request in every one of the six statuses.

Choices to know about: the person is found by name only; typing an Aadhaar number there is refused and cleared, with a pointer to Search, so full numbers never go in a filter. A letter with no `term` from the server shows "Not recorded".

Checks run on 30 Dec 2026: `npx tsc -b` clean; `npx vitest run` 19 files, 212 tests passed; `npm run lint` 0 errors; `npx playwright test` 20 passed; 360 px screenshot reviewed. Cancelling a letter from here is ticket 23.

## Verification (30 Dec 2026)

Every acceptance criterion was checked (7 in all): PASS 7. Full table: `.scratch/lor-platform/verification-2026-12-30.md`.

Status stays In Review; only Sahith moves it to Done.
