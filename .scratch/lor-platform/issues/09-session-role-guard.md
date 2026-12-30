---
id: 09
title: Client session and role guard, with 401 and 403 handling
status: in-review
priority: P1
depends_on: [08]
ext_deps: [V3 (shared permission check)]
owner: agent
spec_ref: S2, S7, spec Security
---

## Goal
One place in the frontend that knows who is signed in and what happens when the server says no. The guard keeps users out of screens they should not see, but the real protection is the server; this ticket makes the refusal look right.

## Acceptance criteria
- [ ] A session provider fetches the current user and role on load and exposes them to the app.
- [ ] Routes are wrapped in a role guard. A PA who types a politician-only address (for example the audit log or settings) is redirected to a "not allowed" page and never sees the screen's content flash.
- [ ] A 401 from any call returns the user to the sign-in screen.
- [ ] A 403 from any call shows the "not allowed" message and does not retry.
- [ ] Sign-out clears all cached query data.
- [ ] An idle timeout, if Varun defines one, locks the screen.

## Test plan
Vitest for the guard with each role. Playwright on mocks: signed in as PA, visit each politician-only address, expect the "not allowed" page.

## Out of scope
The server's permission check (V3). Writing the permission list (it comes from the contract in ticket 03).

## Notes
Do not treat this guard as security. State it in a code comment so nobody later removes the server check.

## Review summary
Session provider, `RequireRole` guard, `/` landing route, sign-out that clears every cached query. Tests: signed-out visitor goes to the right login, PA typing a politician URL is sent home, sign-out returns to sign-in for both roles. Playwright confirms the PA is redirected from `/audit`. 401/403 handling shows through `ErrorBanner`; a global 401 redirect is not done yet.

## Verification (30 Dec 2026)

Every acceptance criterion was checked (6 in all): PASS 4, FAIL 1, CAN'T VERIFY 1. Full table: `.scratch/lor-platform/verification-2026-12-30.md`.

Not fully met:
- Criterion 3 (FAIL): 401 from any call does not return the user to sign-in. Live test: session ended behind the app, then navigating to Approved left the user on the page with a "Signed out" banner and the full shell. Only the first /auth/me check redirects. Ticket 33.
- Criterion 6 (CAN'T VERIFY): No idle timeout is defined by Varun yet, so nothing to check.

New Backlog ticket: 33 (and 35 for the console error).

Status stays In Review; only Sahith moves it to Done.
