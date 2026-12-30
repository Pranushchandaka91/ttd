---
id: 39
title: Mark every unanswered client default in code
status: backlog
priority: P3
depends_on: [11]
ext_deps: []
owner: agent
spec_ref: 11
---

## Goal
Ticket 11 says defaults taken from unanswered client questions must be marked `DEFAULT pending client answer Qn` in code. Markers exist for Q1, Q3, Q6, Q7, X4, X5, X6 and X11. Not marked where the behaviour lives: Q5 (approve cannot go past the quota), X1 (issued means printed), X7 (no edit after submit), X8 (duplicate in a week is blocked), X10 (the 300 rupee darshan uses the same form). Found in verification (30 Dec 2026).

## Acceptance criteria
- [ ] Each default in the question sheet that changes behaviour has a marker comment at the place it is built.
- [ ] A search for `DEFAULT pending client answer` lists every one, and the list matches `client-questions.md`.
- [ ] No behaviour changes.

## Test plan
Search the source; the suite still passes.

## Out of scope
Answering the questions (ticket 02).
