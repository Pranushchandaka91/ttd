---
id: 13
title: PA view of eligible lists (read-only, masked) and suggest a new party person (stays pending)
status: in-review
priority: P2
depends_on: [06]
ext_deps: [P2 (lists and suggestions)]
owner: agent
spec_ref: S4, spec §2
---

## Goal
The PA can look at the Party and Friends & Family lists and can suggest someone new for the Party list, but a suggestion cannot be used until the politician confirms it.

## Acceptance criteria
- [ ] Two list views (Party and Friends & Family), searchable and paged, Aadhaar masked.
- [ ] Party fields shown: name, role (MPP, ZPTC, MPTC, Sarpanch), mandal or village, phone, masked Aadhaar. Friends & Family fields: name, relation, phone, masked Aadhaar.
- [ ] No add, edit or remove control exists on these views for the PA.
- [ ] A "Suggest a person" form for the Party list. After submission the entry appears labelled "Pending, awaiting confirmation".
- [ ] A pending person is not offered as a match in the request flow (server rule; the UI just shows whatever the server returns).

## Test plan
Playwright on mocks: browse lists, suggest a person, see it pending. A test asserts no edit or delete controls exist for the PA role.

## Out of scope
Confirming a suggestion (ticket 18).

## Notes
Friends & Family has no suggestion path: that list builds itself from approvals.

## Review summary

Built the PA Lists screen (Party and Friends & Family tabs, filter, masked Aadhaar, view only) and the Suggest a person dialog. Suggested people appear in a Waiting for the politician card, marked Pending, until the politician confirms. A typed Aadhaar is sent only in the POST body and is cleared after any send, successful or not.

Checks run on 30 Dec 2026: `npx tsc -b` clean; `npx vitest run` 14 files, 135 tests passed; `npm run lint` 0 errors; `npm run build` ok with no mock markers in `dist`; `npx playwright test` 10 passed. A fresh-context code review found 7 important issues, all fixed with regression tests. Lighthouse accessibility 100 on a PA desktop screen and on the politician Approvals screen at phone width.

## Verification (30 Dec 2026)

Every acceptance criterion was checked (5 in all): PASS 4, PASS (mock only) 1. Full table: `.scratch/lor-platform/verification-2026-12-30.md`.

Status stays In Review; only Sahith moves it to Done.
