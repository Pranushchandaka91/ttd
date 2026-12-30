---
id: 34
title: Lost-phone message on the login screens
status: backlog
priority: P2
depends_on: [08]
ext_deps: [V5 (wording)]
owner: agent
spec_ref: 08, spec §1
---

## Goal
Ticket 08 asks for a lost-phone message that points to the office's rehearsed recovery process. Neither login screen has one; the only hint is "Accounts are issued by the politician's office". Found in verification of ticket 08 (30 Dec 2026).

## Acceptance criteria
- [ ] The politician sign-in screen has a short message for someone who has lost their phone, pointing to the office's recovery process. It is not a link to a public recovery page.
- [ ] The PA sign-in screen has the equivalent for a lost authenticator phone.
- [ ] Until Varun's V5 wording arrives, the text is a clearly marked placeholder (`DEFAULT pending V5 wording`) that only says to contact the office.
- [ ] There is still no sign-up, forgot-password or public recovery link.

## Test plan
Component test for each screen that the message is present and no link to a recovery page exists.

## Out of scope
The recovery process itself (Varun).
