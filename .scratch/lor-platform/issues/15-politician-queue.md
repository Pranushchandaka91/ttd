---
id: 15
title: Politician queue (three groups, quota counters, priority on top, mobile-first)
status: in-review
priority: P1
depends_on: [05, 06]
ext_deps: [P5, P6 (queue data)]
owner: agent
spec_ref: S5, spec §4, user flow step 8
---

## Goal
The politician's main screen on his phone: this week's requests split into Party, Friends & Family and ₹300, with how much quota is left in each, and carried-over requests at the top.

## Acceptance criteria
- [ ] Three groups, each with a quota counter such as "2 of 4 left".
- [ ] Priority-list requests are pinned at the top of their group, in the order they arrived.
- [ ] Each card shows name, masked Aadhaar, category, referred by, darshan date, companions, the eligibility flag with its reason, and the date it was entered.
- [ ] Not eligible requests are visually distinct and labelled.
- [ ] Works one-handed: primary actions are reachable by thumb, tap targets are at least 44 px, and no horizontal scrolling at 360 px.
- [ ] Loading, empty and error states.
- [ ] The queue refreshes after any decision and when the app is brought back to the foreground.

## Test plan
Playwright at 360 x 740 on mocks. Visual check on a real phone in ticket 28.

## Out of scope
The approve and reject actions (ticket 16).

## Notes
Use frontend-design for a layout that is easy to scan in a few seconds. Politician has no notifications by default (X9).

## Review summary

Built the Approvals screen (the politician queue): three groups by category with the weekly quota as pips and words, carried-over requests pinned first, each card showing flag and reason, masked Aadhaar, referrer and dates. A failed refresh keeps the list and any open dialog on screen.

Checks run on 30 Dec 2026: `npx tsc -b` clean; `npx vitest run` 14 files, 135 tests passed; `npm run lint` 0 errors; `npm run build` ok with no mock markers in `dist`; `npx playwright test` 10 passed. A fresh-context code review found 7 important issues, all fixed with regression tests. Lighthouse accessibility 100 on a PA desktop screen and on the politician Approvals screen at phone width.

Redesign on 30 Dec 2026 at Sahith's request: each request is now a flat row (name, Carried over, Eligible / Not eligible chip, darshan date, +companions). Aadhaar, category, referred by, entered date, the reason and the actions open on tap, click, keyboard focus, or hover with a mouse. Re-checked: tsc clean, vitest 136 passed, lint 0 errors, playwright 10 passed, 360 px screenshots reviewed.

## Verification (30 Dec 2026)

Every acceptance criterion was checked (7 in all): PASS 7. Full table: `.scratch/lor-platform/verification-2026-12-30.md`.

Status stays In Review; only Sahith moves it to Done.
