---
id: 11
title: PA new request form (category, visit details, companion cap, referred by, darshan type)
status: in-review
priority: P1
depends_on: [10]
ext_deps: [P3 (companion limit setting), P4 (check endpoint)]
owner: agent
spec_ref: S3, spec §3, Q7, Q4, X4 to X6, X10
---

## Goal
The form the PA fills in for each incoming request, with every field the letter needs.

## Acceptance criteria
- [ ] Category choice: Party, Friends & Family, or ₹300 darshan.
- [ ] Fields: darshan date, accommodation dates (optional, X6), darshan type (VIP break darshanam or archana, Q7), protocol date (optional, X5), number of companions (a count only, capped by the companion limit from Settings), cell number, referred by (free text, X4).
- [ ] For a person not on a list: name and Aadhaar are typed in (Q7). The Aadhaar input is masked as typed and is never echoed back in full.
- [ ] Companions are a number field; the form never asks for companion names.
- [ ] Validation messages for dates (darshan date not in the past, accommodation range valid), phone format, and companion limit.
- [ ] The form saves nothing locally; no draft with a full Aadhaar number is written to browser storage.
- [ ] Defaults taken from unanswered client questions are marked in code as `DEFAULT pending client answer Qn`.

## Test plan
Component tests for validation. Playwright on mocks: fill each category and reach the eligibility step. Test that a full Aadhaar never appears in storage or URLs.

## Out of scope
The eligibility logic itself (ticket 12 shows its result; P4 computes it).

## Notes
Q4 and X10: ₹300 uses the same form with no list check until the client answers.

## Review summary
Form with category, person or new person (Aadhaar hidden as typed), dates, darshan type, companions as a count, referred by. Validation unit-tested. The form is cleared after submit and nothing is stored in the browser. Gap: the PA cannot read the companion limit (`GET /settings` is politician-only), so the server's message is shown; needs a contract change with Pranush. Defaults are marked in code for Q7, X4, X5 and X6.

## Verification (30 Dec 2026)

Every acceptance criterion was checked (7 in all): PASS 6, PARTIAL 1. Full table: `.scratch/lor-platform/verification-2026-12-30.md`.

Not fully met:
- Criterion 5 (PARTIAL): Live: phone ("Enter a 10-digit mobile number") and past date messages work. A companion count over the limit is only caught by the server, shown under "Something went wrong" with the message "At most 4 companions are allowed per letter." The PA cannot read the limit from Settings, so the form cannot check it first. Ticket 37.

New Backlog ticket: 37 and 39.

Status stays In Review; only Sahith moves it to Done.
