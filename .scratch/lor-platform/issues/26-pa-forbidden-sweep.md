---
id: 26
title: Playwright sweep: the PA session tries every politician-only action and is refused each time
status: blocked
priority: P1
depends_on: [24, 25]
ext_deps: [V3]
owner: agent
spec_ref: S8, work split "Ready to launch when"
---

## Goal
Prove, against the real staging server, that nothing the politician can do can be done with the PA's login. This is a launch criterion.

## Acceptance criteria
- [ ] A list of every politician-only endpoint is generated from the contract roles in ticket 03: approve, reject, approve anyway, list add, edit, remove and confirm, settings read and update, audit log, term start, priority removal, letter cancel, and any others.
- [ ] A test signs in as the PA and calls each endpoint directly (not through the UI) and expects 403 each time, with no data change.
- [ ] A test signs in as the PA and visits each politician-only screen address and expects the "not allowed" page.
- [ ] A test confirms the PA cannot see the audit log content by any route.
- [ ] A test with no session expects 401 on every endpoint.
- [ ] The list is checked against the contract in CI so a new politician-only endpoint without a test fails the build.
- [ ] Results are saved as a report for the launch checklist.

## Test plan
The sweep is the test. Run it on staging and show the output.

## Out of scope
Fixing a missing permission; raise a ticket for Varun.

## Notes
Use the `/qa` or `/careful` approaches from gstack if helpful. Runs with fake people only.

## Blocked

Blocked on the backend. The point of this sweep is that the real server refuses each politician-only action from a PA session, and that only exists once Varun's role checks are deployed (V3) on staging. The mock already refuses these (the unit tests prove it), but a pass against the mock says nothing about the real server. To unblock: the staging URL and a PA login, then run the sweep against it. The sweep can be written once we know the endpoints are live.
