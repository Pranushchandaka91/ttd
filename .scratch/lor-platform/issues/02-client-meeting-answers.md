---
id: 02
title: Client meeting, answers, blanked sample letter and letterhead (human)
status: backlog
priority: P1
depends_on: [01]
ext_deps: []
owner: human (Sahith)
spec_ref: S1, spec.md §7
---

## Goal
Sahith meets the client's office, gets written answers to the open questions, and collects the blanked sample letter and the letterhead. The answers are shared with Pranush and Varun; the sample letter and letterhead go to Varun, because without them his letter PDF (V6) cannot be finished.

## Acceptance criteria
- [ ] Every question on the sheet has a written answer, or is explicitly marked "defer, use default".
- [ ] The answers are written into `spec.md` §7 and shared with Pranush and Varun.
- [ ] The blanked sample letter and the letterhead are stored in the project (no real Aadhaar, phone number or signature in them).
- [ ] The sample letter and letterhead have been handed to Varun.
- [ ] Question 8 (which part of the letter number counts up, and where it starts) has a real answer, not a default.
- [ ] The lawyer question has been raised, with an owner and a date for the answer.

## Test plan
Check the sheet: no blank answers. Open the sample letter and check that no real personal data is visible.

## Out of scope
Building anything. Changing the spec text beyond recording the answers.

## Notes
This is a human task; the agent only helps record and distribute answers. If the answers are late, build the suggested defaults and mark them in code as `DEFAULT pending client answer Qn`.
