---
id: 08
title: Login screens (PA password and authenticator code, politician passkey)
status: in-review
priority: P1
depends_on: [06]
ext_deps: [V2 (PA login flow), V5 (politician passkey flow)]
owner: agent
spec_ref: S2, spec §1
---

## Goal
The two sign-in screens, built against Varun's login endpoints. Varun owns how login works; this ticket is only what the user sees. Confirm with Varun that Sahith builds these screens.

## Acceptance criteria
- [ ] PA screen: username and password, then a six-digit authenticator code step.
- [ ] Politician screen: one "Sign in with passkey" button that triggers the browser's passkey prompt.
- [ ] There is no sign-up link, no "forgot password" link, and no public recovery page.
- [ ] Wrong password, wrong code and lock-out after repeated attempts each show a clear message without saying which part was wrong (for example "Sign-in failed").
- [ ] A lost-phone message points to the office's rehearsed recovery process (wording from Varun's V5).
- [ ] After sign-in the user lands in the right shell for their role.
- [ ] Nothing about login is stored in localStorage; the session uses the cookie mechanism Varun defines.

## Test plan
Component tests for each state. Playwright on mocks for the PA flow. The passkey flow is tested on a real device in ticket 28 (a passkey cannot be fully simulated).

## Out of scope
Password hashing, rate limiting, authenticator setup, passkey registration, recovery process (all Varun).

## Notes
Until V2 and V5 exist, build against the mock login endpoints in ticket 05.

## Review summary
PA: password then authenticator code, with Start again and a link to the politician sign-in. Politician: passkey button using the browser's standard WebAuthn JSON helpers, with readable errors for cancel, timeout and unsupported browsers. With mocks on, the passkey prompt is skipped. Still needs Varun to confirm he owns the login endpoints and the passkey options format.

## Verification (30 Dec 2026)

Every acceptance criterion was checked (7 in all): PASS 5, PASS (mock only) 1, FAIL 1. Full table: `.scratch/lor-platform/verification-2026-12-30.md`.

Not fully met:
- Criterion 5 (FAIL): No lost-phone message exists on either login screen (grep for lost, recover and similar found nothing). Wording is waiting for V5, but there is no placeholder. Ticket 34.

New Backlog ticket: 34.

Status stays In Review; only Sahith moves it to Done.
