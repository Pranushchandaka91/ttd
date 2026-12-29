---
id: 27
title: Full-week simulation with fake people
status: blocked
priority: P1
depends_on: [24, 25, 22, 23]
ext_deps: [P6, P7, P8, V8, V9]
owner: agent prepares, human runs with the PA and politician
spec_ref: S8, work split week 4 checkpoint
---

## Goal
Run a whole simulated week on staging with fake people, covering everything that matters, so problems show up before the client does. This must not shrink to an afternoon because earlier work ran late.

## Acceptance criteria
- [ ] A written script covers: PA enters requests in all three categories; every eligibility reason appears; the politician approves, rejects and approves anyway; quotas run out; the week resets; unapproved eligible requests carry over; the PA confirms a new date; the politician sees them at the top; a letter is cancelled and its slot returns; letters are printed and reprinted; history and the audit log record all of it.
- [ ] The script is run to the end on staging with fake data, and every step's result is written down.
- [ ] Two approvals at once for the last slot give exactly one letter.
- [ ] After the simulated week end, the carried-over people are right and appear once.
- [ ] A backup is restored and the data matches (with Varun).
- [ ] Every bug found is a ticket; nothing is silently fixed.

## Test plan
Follow the script and record pass or fail per step. Add the repeatable parts to the Playwright suite.

## Out of scope
Real data. Training (ticket 29).

## Notes
This is the week 4 checkpoint: quotas run out, requests carry over, a letter is cancelled, and a backup is restored.

## Blocked

Blocked on the backend, and partly human work. The full-week simulation needs the weekly reset, history queries and cancel (P6, P7, P8) and the backup and restore (V8, V9) on staging, and the PA and politician run it themselves. To unblock: all of those deployed to staging. Once they are, I can prepare the script and the fake people.
