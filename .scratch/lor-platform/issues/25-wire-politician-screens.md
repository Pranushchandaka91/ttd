---
id: 25
title: Wire the politician screens to real endpoints on staging
status: blocked
priority: P1
depends_on: [15, 16, 17, 18, 19]
ext_deps: [P3, P5, P6 (queue, approval, reset), V5, V6, V7]
owner: agent
spec_ref: S5, S6
---

## Goal
The politician approves on a phone against the real server, and the correct letter appears in the PA's Approved list.

## Acceptance criteria
- [ ] The politician queue, approve, reject and approve anyway work against staging.
- [ ] The politician logs in with a passkey on a phone and approves a request; the right letter number and PDF appear in the PA's Approved list.
- [ ] Two approvals sent at the same moment for the last slot produce exactly one letter, and the second user sees the conflict message.
- [ ] Every setting in spec section 9 can be changed on screen and takes effect on the server.
- [ ] The lists screen works, including confirming a PA suggestion.
- [ ] Mocks are off.

## Test plan
Playwright against staging for the approval and settings flows. A small script fires two approvals at once for the last slot and asserts one success and one conflict.

## Out of scope
Server fixes; raise them as tickets.

## Notes
This is the week 3 checkpoint from the work split: the politician approves on a phone and the correct letter appears in the PA's Approved list.

## Blocked

Blocked on the backend. This ticket points the politician screens at the real staging server. It needs Pranush's queue, approval and weekly reset endpoints (P3, P5, P6) and Varun's staging (V5, V6, V7). The screens already run on the mock API. To unblock: the staging URL and working endpoints, then run the politician Playwright flows against them, including the real approval and the letter appearing in the PA's Approved list.
