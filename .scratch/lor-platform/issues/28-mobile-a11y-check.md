---
id: 28
title: Mobile and accessibility check of the politician screens, then a check on his actual phone (human)
status: backlog
priority: P2
depends_on: [25]
ext_deps: [V5 (passkey)]
owner: agent for automated checks, human for the real phone
spec_ref: S5, S8
---

## Goal
The politician's screens must work one-handed on his actual phone, including the passkey login, which cannot be fully tested without the device.

## Acceptance criteria
- [ ] Automated checks at 360 and 412 px widths: no horizontal scrolling, tap targets at least 44 px, text readable, focus order correct, contrast passing.
- [ ] Lighthouse accessibility score reported (chrome-devtools-mcp), and each issue fixed or logged.
- [ ] On his actual phone (make and version recorded from question X2): the passkey sign-in works with his fingerprint or face, the queue loads, he can approve and reject one-handed, and settings are usable.
- [ ] The result is written down with a photo or screen recording that contains only fake data.
- [ ] Any phone problem found is a ticket.

## Test plan
Automated run, then a short session on the real phone with Sahith.

## Out of scope
The lost-phone recovery rehearsal (Varun, V5).

## Notes
This is the "done when" for S5: works one-handed on his actual phone.
