---
id: 36
title: Add approved, issued and cancelled letters to the mock seed data
status: backlog
priority: P3
depends_on: [05]
ext_deps: []
owner: agent
spec_ref: 05
---

## Goal
Ticket 05 asks for seed data with requests in every status. The seed has pending, rejected and carried-over requests but `letters: []`, so approved, issued and cancelled only exist after someone acts. A client opening the prototype sees an empty Approved list and nothing to cancel. Found in verification of ticket 05 (30 Dec 2026).

## Acceptance criteria
- [ ] A fresh mock database has at least one approved, one issued (printed) and one cancelled request, each with a letter number, all with obviously fake names and masked Aadhaar.
- [ ] Quota counters in the seed still add up with these letters (used this week matches).
- [ ] The prototype walkthrough script and its tests are updated if they assumed an empty Approved list; no test is weakened.
- [ ] Start again in the prototype restores this data.

## Test plan
Existing unit, browser and prototype suites pass; add a test that a fresh database has every status.

## Out of scope
Real data.
