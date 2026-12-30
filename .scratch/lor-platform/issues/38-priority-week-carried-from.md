---
id: 38
title: Show the week a request was carried from on the priority list
status: backlog
priority: P3
depends_on: [22]
ext_deps: [Pranush: field in the contract]
owner: agent
spec_ref: 22
---

## Goal
Ticket 22 lists "the week they were carried from". It was removed because the screen guessed Monday-based weeks, and the contract has no such field. Needs Pranush to add one (for example `carriedFromWeekStart`). Found in verification of ticket 22 (30 Dec 2026).

## Acceptance criteria
- [ ] The contract has a field for the week a request was carried from, agreed with Pranush.
- [ ] The mock and generated types match it.
- [ ] The priority list shows it, using the reset day from Settings rather than assuming Monday.
- [ ] Existing priority tests still pass; new tests cover the column.

## Test plan
Contract lint, type check, priority unit and browser tests.

## Out of scope
Changing how carry-over works on the server.
