---
id: 14
title: PA Approved list with a print button that opens the server PDF
status: in-review
priority: P1
depends_on: [06]
ext_deps: [V6 (letter PDF), V8 (print logging)]
owner: agent
spec_ref: S4, spec §5
---

## Goal
After the politician approves, the person appears in the PA's Approved list and the PA can print the letter. The PA can print but can change nothing on the letter.

## Acceptance criteria
- [ ] The Approved list shows letter number, pilgrim name, masked Aadhaar, category, darshan date, status (approved, issued, cancelled) and print count.
- [ ] Each row has a Print button that opens the server-generated PDF in a new tab or print dialog. The PDF is generated only on the server; the frontend never builds letter content.
- [ ] Reprint is possible and is clearly labelled as a reprint; the server logs every print (V8) and the frontend adds nothing to the letter.
- [ ] Cancelled letters show as Cancelled and have no Print button.
- [ ] No button, link or form lets the PA change letter details or the letter number.
- [ ] A sample letter PDF is available to the mock so the print flow can be shown before V6 exists.

## Test plan
Playwright on mocks: approve in the politician view, see the row, print. A test searches the page for any input bound to letter fields and expects none.

## Out of scope
Building the PDF (V6), numbers and QR (V7), print logging (V8).

## Notes
"Issued" is shown for letters printed at least once (default X1).

## Review summary

Built the Approved list (read only, letter number in monospace, masked Aadhaar, print count) and the Print and Reprint button. The button opens a blank tab first so the pop-up blocker does not stop it, records the print, then shows the server PDF. The list refreshes even if the PDF fetch fails after the print was recorded.

Checks run on 30 Dec 2026: `npx tsc -b` clean; `npx vitest run` 14 files, 135 tests passed; `npm run lint` 0 errors; `npm run build` ok with no mock markers in `dist`; `npx playwright test` 10 passed. A fresh-context code review found 7 important issues, all fixed with regression tests. Lighthouse accessibility 100 on a PA desktop screen and on the politician Approvals screen at phone width.

## Verification (30 Dec 2026)

Every acceptance criterion was checked (6 in all): PASS 6. Full table: `.scratch/lor-platform/verification-2026-12-30.md`.

Status stays In Review; only Sahith moves it to Done.
