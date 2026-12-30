# Board

Feature: `lor-platform` (Sahith's slice: S1 to S8). Spec: `lor-platform/spec.md`. Tickets: `lor-platform/issues/`.
The ticket's frontmatter `status` is the source of truth; this board mirrors it. Only Sahith moves a ticket to Done.

## Backlog
- [34] Lost-phone message on the login screens (lor-platform) — P2
- [35] Fix the "expected a native button" console error on Not allowed and the zero-quota card (lor-platform) — P3
- [36] Add approved, issued and cancelled letters to the mock seed data (lor-platform) — P3
- [37] Show a too-many-companions error beside the field (lor-platform) — P3
- [38] Show the week a request was carried from on the priority list (lor-platform) — P3
- [39] Mark every unanswered client default in code (lor-platform) — P3
- [02] Client meeting, answers, blanked sample letter and letterhead (human) (lor-platform) — P1
- [28] Mobile and accessibility check, real phone (human) (lor-platform) — P2
- [29] Training guides and handover checklist (lor-platform) — P2
- [30] Handover session (human) (lor-platform) — P2

## Ready

## In Progress

## In Review
- [33] When any call returns 401, send the user back to the sign-in screen (lor-platform) — P1
- [07] Clickable prototype for client sign-off (lor-platform) — P1
- [23] Cancel a letter (lor-platform) — P3
- [17] Carried-over request: confirm a new date (lor-platform) — P2
- [20] History screen and per-person view (lor-platform) — P2
- [22] Priority list screen (lor-platform) — P2
- [18] Politician manages lists and confirms suggestions (lor-platform) — P2
- [19] Politician settings (lor-platform) — P2
- [21] Audit log screen, politician only (lor-platform) — P1
- [31] Politician can do everything the PA can, plus approve (lor-platform) — P1
- [16] Approve, Reject, Approve anyway (lor-platform) — P1
- [15] Politician queue (lor-platform) — P1
- [14] PA Approved list and print (lor-platform) — P1
- [13] PA lists view and suggest a party person (lor-platform) — P2
- [12] Eligibility result panel and submit (lor-platform) — P1
- [11] PA new request form (lor-platform) — P1
- [10] PA search (lor-platform) — P1
- [09] Client session and role guard (lor-platform) — P1
- [08] Login screens (lor-platform) — P1
- [06] Shared layout and components (lor-platform) — P1
- [05] MSW mock API with fake people and a fake approval (lor-platform) — P1
- [04] Frontend scaffold (lor-platform) — P1
- [03] API contract draft, agreed with Pranush (lor-platform) — P1
- [01] Client question sheet and answer template (lor-platform) — P1

## Done
- [32] Visual redesign: login, shell, approvals, shared components (lor-platform) — P2

## Blocked
- [27] Full-week simulation (lor-platform) — P1
- [26] PA forbidden-action sweep (lor-platform) — P1
- [25] Wire the politician screens to staging (lor-platform) — P1
- [24] Wire the PA screens to staging (lor-platform) — P1

---

## Status summary (30 Dec 2026)

**Finished and waiting for Sahith's review (In Review):** every screen for both roles on the mock API (tickets 01, and 03 to 23, plus 31). Ticket 32 (the visual redesign) is Done. Latest checks: `npx tsc -b` clean, `npx vitest run` 238 passed, `npm run lint` 0 errors, `npx playwright test` 26 passed, `npm run test:prototype` 2 passed, `npm run lint:contract` valid. A fresh-context code review of tickets 07 and 17 to 23 found 5 issues; 4 fixed, and the fifth (edit a person is a partial update) was fixed in the contract.

**Verification of every In Review ticket (30 Dec 2026):** 145 acceptance criteria checked across the 23 tickets: 122 pass, 8 pass on the mock only, 5 pass with a note, 3 partial, 2 fail, 5 can't be verified here (need Pranush, Varun, a real device or the client). Report: `lor-platform/verification-2026-12-30.md`; each ticket has a Verification section. Tickets with every criterion a plain pass: 12, 14, 15, 20. The two failures are in 08 (no lost-phone message) and 09 (a 401 does not send the user to sign-in). They and the smaller findings are new tickets 33 to 39; ticket 33 (the 401 fix) is now built and In Review. Status of all 23 stays In Review.

**Blocked (24 to 27):** they need real endpoints and a staging server from Pranush and Varun. The reason is written on each ticket.

**Human work (Backlog):** 02 client meeting and answers, 28 real-phone check, 29 training guides, 30 handover session.

**Open items for Sahith:**
- Tell Pranush the contract changed: editing a person is now a partial update (`PersonUpdate`), and the priority list needs a "week carried from" field if we want to show it.
- Confirm the real server's audit action names with Pranush (the audit log filter assumes names such as `people.search`, `request.approved`, `letter.cancelled`).
- Ticket 07: the client click-through and written agreement are yours. The script is `lor-platform/prototype-walkthrough.md`. The prototype is not hosted anywhere yet (needs HTTPS and a rule sending unknown paths to `index.html`).
- Client defaults still open: Q3, Q5, Q6, X11 and the rest of the question sheet.

Standing duties (not tickets): review Varun's pull requests; relay client answers to Pranush and Varun.
