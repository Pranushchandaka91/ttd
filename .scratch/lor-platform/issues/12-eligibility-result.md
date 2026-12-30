---
id: 12
title: Eligibility result panel with reasons, and submit (allowed even when not eligible)
status: in-review
priority: P1
depends_on: [11]
ext_deps: [P4 (eligibility check)]
owner: agent
spec_ref: S3, spec §3 and user flow steps 4 to 6, Q1, X8
---

## Goal
After the PA fills the form, show what the system decided and why, and let him submit. The PA can never change the result.

## Acceptance criteria
- [ ] The result is shown as Eligible, Not eligible or New Friends & Family, always with its reason text.
- [ ] Every reason named in the spec appears correctly: "Not on party list", "Already received a letter on 12 Mar 2026" (with the real date), "New Friends & Family" (which does not block).
- [ ] Quota left for the category is shown separately from eligibility (default for Q1), for example "Eligible, 2 of 4 Party slots left this week".
- [ ] A duplicate request for the same person in the same week is blocked with a reason (default X8).
- [ ] The PA can submit even a Not eligible request; the confirmation says it will arrive flagged Not eligible.
- [ ] No control lets the PA change the flag or the reason.
- [ ] After submit, the PA sees a confirmation and the request appears in history as pending.

## Test plan
Playwright on mocks, one scenario per reason. A test asserts there is no editable element bound to the flag.

## Out of scope
Computing eligibility (P4). The politician's side of the request (ticket 15).

## Notes
Defaults for Q1 and X8 are marked in code until the client answers.

## Review summary
Read-only result panel: flag with reason, quota pips shown separately, note that Not eligible can still be submitted. Tests cover every reason (not on party list, already received with the real date, new Friends & Family, duplicate this week), confirm the panel has no editable controls, and confirm the form and storage are cleared after submit. Playwright flow passes.

## Verification (30 Dec 2026)

Every acceptance criterion was checked (7 in all): PASS 7. Full table: `.scratch/lor-platform/verification-2026-12-30.md`.

Status stays In Review; only Sahith moves it to Done.
