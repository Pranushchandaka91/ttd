# Tirupati LOR platform: Sahith's slice (screens, client and final testing)

Source documents: `Tirupati LOR platform — user flow, features and security.pdf` (the product spec, referred to below as "the spec", with section numbers 1 to 9 under "Features and functionality") and `Tirupati_LOR_Work_Split.pdf` (the work split, with tasks P1 to P8, S1 to S8 and V1 to V9).

This document covers only the part Sahith owns: tasks S1 to S8. Pranush's data and rules (P-tasks) and Varun's access, letters and hosting (V-tasks) appear here only as dependencies.

## 1. Problem and goal

Today the PA checks eligibility by hand in spreadsheets, edits the tables himself and can approve people who are not on the list. The politician has to take the PA's word for it.

The platform changes this:

- The PA still receives requests, but only enters and checks them. He cannot approve.
- The system, not the PA, decides whether a person is eligible.
- Only the politician can approve, and only an approval produces a printed letter.
- Every request, approval and rejection is kept in a history that cannot be edited.
- Only the politician and the PA can access the platform.

Sahith's slice is everything the two users see and touch, plus every conversation with the client's office, plus the final test with fake people and the handover.

## 2. Users and devices

There are exactly two users.

**The PA (data operator and checker).** Works at a desktop or laptop browser. Needs to print letters. Logs in with a password and an authenticator app. Can search, enter requests, view lists (Aadhaar masked), view history and the priority list, see the Approved list and print approved letters. Cannot approve, reject, change an eligibility flag, edit lists or see the audit log.

**Change on 30 Dec 2026 (Sahith).** The politician can also do everything the PA can: search, enter and check requests, view lists, see the Approved list and print, and the layout is the same side navigation with an Approvals item added. This means the person who enters a request can also approve it, so the two-person separation is no longer guaranteed (the audit log still records who did what). Contract change for Pranush to agree: `POST /requests/check`, `POST /requests` and `PATCH /requests/{id}/dates` now allow the politician as well as the PA. The PA's limits are unchanged.

**The politician (approver).** Works on his own phone, one-handed, often in short moments. Logs in with a passkey unlocked by fingerprint or face. Sees the weekly queue, approves, rejects or approves anyway, manages the eligible lists and settings, and sees the full history and audit log. He is the only person who can cancel a letter (default answer to client question 6).

Device assumptions are unconfirmed (see client question X2). Until answered, the PA screens target a current desktop browser and A4 printing, and the politician screens target a modern phone browser at 360 px width and up.

## 3. Technology decision (agreed with Sahith)

The frontend is a single-page app built with React, Vite, TypeScript and Tailwind, using shadcn components. FastAPI is the only server and enforces every rule. The SPA only reflects what the server allows. The work split suggests Next.js, but that adds a second server to secure and host, and the frontend would still have to trust FastAPI for every decision. Pranush and Varun must still agree the stack on day one (work split rule 5); this choice is Sahith's recommendation to them.

## 4. Rules every screen obeys

1. **The server enforces every rule.** Hiding a button is never the protection. Every politician-only screen also has a server-side 403 behind it, and a test proves it.
2. **Aadhaar is never full on screen.** The frontend only ever receives the masked form `XXXX-XXXX-1234` from the server. The full number appears only on the printed letter PDF, which the server generates. The frontend never stores, logs or puts a full Aadhaar number in a URL, error message or analytics event.
3. **The PA has no edit control** on eligibility flags, lists, letter details or letter numbers. Not disabled, not hidden: absent.
4. **No optimistic approval.** An approval is shown as done only after the server confirms it. If two approvals compete for the last slot, the loser sees a clear "quota already used" message and the queue refreshes.
5. **One JSON shape.** Every API call returns the same success and error envelope (agreed in ticket 03). The frontend has one place that parses it.
6. **No real data.** Fake people only until launch. No real Aadhaar number or signature goes on a laptop, in a chat or in the repository.
7. **Fake until real.** Screens are built against a mock of the agreed API contract (including a fake approval) until Pranush's and Varun's real endpoints exist, then wired to staging.

## 5. Screen inventory

| Screen | Role | Spec section | Task |
|---|---|---|---|
| Login (password + authenticator code) | PA | 1 | S2 (UI), V2 (flow) |
| Login (passkey) | Politician | 1 | S2 (UI), V5 (flow) |
| Search people (Aadhaar, phone, name) | PA | 3 | S3 |
| New request form | PA | 3 | S3 |
| Eligibility result with reason | PA | 3 | S3 |
| Eligible lists (view, suggest) | PA | 2 | S4 |
| Approved list with print | PA | 5 | S4 |
| Weekly queue (three groups, quota counters) | Politician | 4 | S5 |
| Approve, reject, approve anyway | Politician | 4 | S5 |
| Manage lists, confirm pending suggestions | Politician | 2 | S6 |
| Settings | Politician | 9 | S6 |
| History and per-person view | Both | 7 | S7 |
| Priority list | Both view, politician removes | 6 | S7 |
| Audit log | Politician only | 8 | S7 |
| Cancel a letter | Politician | 5, 7 | S7 |

## 6. Endpoints the screens need (to agree with Pranush and Varun)

Ticket 03 turns this into a written contract. The screens need at least:

- Session: login steps for both users, current user and role, logout.
- People: search the lists; list the Party and Friends & Family lists; suggest a Party person (PA); add, edit, remove and confirm a person (politician).
- Requests: run the eligibility check for a draft request; submit a request; list this week's queue grouped by category with quota left; fetch one request.
- Decisions: approve, reject, approve anyway (reason required). Politician only.
- Letters: list approved letters; get the print-ready PDF link; record a print; cancel a letter (politician only).
- Priority list: list; remove an entry (politician only).
- History: list with filters; per-person view.
- Audit log: list (politician only).
- Settings: read and update quotas, companion limit, term dates, reset day; upload letterhead and signature.

The contract defines: the success and error envelope, the error codes (including `FORBIDDEN`, `QUOTA_EXHAUSTED`, `ALREADY_DECIDED`, `VALIDATION_ERROR`), pagination, and how Aadhaar appears (masked only).

## 7. Open questions and the default we build until they are answered

The work split lists nine questions. I added the extras (X1 to X11), which the spec leaves open but affect screens. Sahith takes all of them to the client; the printable sheet is `client-questions.md`.

| # | Question | Default we build |
|---|---|---|
| 1 | What does "no quota left" do to a request? | Show quota separately from eligibility |
| 2 | Who can scan the QR code? | One public page with only number, date and valid or cancelled |
| 3 | Dates on a carried-over request? | PA confirms a new date before it can be approved |
| 4 | Rules for ₹300 darshans? | No list check; ask about the other two (letter needed? counts once per term?) |
| 5 | Can the politician approve past the weekly quota? | No; he changes the quota in Settings, which is logged |
| 6 | Who cancels a letter, and is the slot returned? | Politician only; slot and term record are returned |
| 7 | Which details are missing from the request form? | Add VIP break or archana, and name and Aadhaar for people not on a list; count companions only |
| 8 | Which part of the letter number counts up? | Ask; do not guess |
| 9 | Who controls the server after handover? | Client owns the accounts; our access is removed or logged |
| X1 | Does "issued" mean "printed"? | Issued means printed at least once |
| X2 | Which phone does the politician use? Which PA device, browser and printer? | Modern phone browser; desktop browser; A4 |
| X3 | English only, or English and Telugu? | English only |
| X4 | Is "referred by" free text or a fixed list? | Free text |
| X5 | What is the "protocol date" versus the darshan date? | Separate optional field on the form, printed on the letter |
| X6 | Are accommodation dates optional? | Optional |
| X7 | Can the PA edit or withdraw a submitted request? | No |
| X8 | Same person requested twice in one week? | Block with a reason |
| X9 | Should the politician get a notification for new requests? | No |
| X10 | Does the ₹300 darshan need the full request form (Aadhaar, letter)? | Same form, no list check |
| X11 | What does "remove from priority list" mean: back to the normal queue, or the request is dropped? | Back to the normal queue (the mock does this) |

Also for the client's lawyer: what the office must do to store full Aadhaar numbers and use a scanned signature. This must be settled before any real data goes in.

## 8. Acceptance per task

These are the "Done when" lines from the work split, made testable. Each is attached to a ticket in `issues/`.

- **S1:** Written answers to the open questions are shared with Pranush and Varun. The blanked sample letter and letterhead are with Varun.
- **S2:** The client has clicked through a prototype of both sides and agreed in writing. The shared layout and components exist.
- **S3:** A request can be entered on staging without help: search, category, visit details, eligibility result with reason.
- **S4:** No button or link lets the PA change letter details. The Approved list prints the server PDF.
- **S5:** The politician queue works one-handed on his actual phone: three groups, quota counters, priority on top, approve, reject, approve anyway.
- **S6:** Every setting in spec section 9 can be changed on screen.
- **S7:** History, audit log and priority list work. The PA cannot open the audit log, even by typing its address.
- **S8:** The PA and the politician each complete a simulated week unaided.

Launch criteria that touch Sahith's slice: the PA's login has been tried against every politician-only action and refused each time (ticket 26); the client has accepted a printed letter next to a real one (Varun's V6, with Sahith supplying the sample); the lost-phone process and backup restore have been rehearsed (Varun); ownership after handover is agreed in writing (ticket 29).

## 9. Out of scope for Sahith

- Eligibility and quota logic, approval transaction, weekly reset (Pranush: P3 to P8).
- How login, permissions, Aadhaar encryption, the letter PDF, letter numbers, QR codes and print logging are built (Varun: V2 to V8).
- Hosting, staging, backups (Varun: V1, V9).
- Reviewing: Sahith reviews Varun's pull requests, and Pranush reviews Sahith's. This is a standing duty, not a ticket.

## 10. Risks

- **Client answers late.** Holds up eligibility, the letter and the QR code. Mitigation: build the suggested defaults and mark them in the UI code as `// DEFAULT pending client answer Qn`.
- **API drift.** Mocks diverge from the real endpoints. Mitigation: one contract (ticket 03) that both mocks and server tests follow.
- **Approval not ready.** Screens are built against a fake approval until the real one exists.
- **Full-week test squeezed.** It needs everything else finished; it must not shrink to an afternoon.
- **Passkey on the politician's phone.** Depends on his actual phone and browser (question X2).
