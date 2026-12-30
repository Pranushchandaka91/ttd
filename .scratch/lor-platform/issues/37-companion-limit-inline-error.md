---
id: 37
title: Show a too-many-companions error beside the field
status: backlog
priority: P3
depends_on: [11]
ext_deps: []
owner: agent
spec_ref: 11
---

## Goal
A companion count over the limit is only caught by the server. The PA sees a banner titled "Something went wrong" with "At most 4 companions are allowed per letter.", away from the field. The PA cannot read Settings, so the form does not know the limit. Found in verification of ticket 11 (30 Dec 2026).

## Acceptance criteria
- [ ] When the server refuses the companion count, the message appears next to the Companions field and the banner title is not 'Something went wrong'.
- [ ] If the contract can give the PA the limit (for example in the eligibility check or a public setting), the form checks it before sending; otherwise it relies on the server message.
- [ ] Other validation errors are unchanged.

## Test plan
Component test with the mock returning the companion error; browser check.

## Out of scope
Letting the PA see Settings.
