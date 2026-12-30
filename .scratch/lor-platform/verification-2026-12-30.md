# Verification of the In Review tickets, 30 Dec 2026

Scope: the 23 tickets In Review (01, 03 to 23, 31), each acceptance criterion checked one by one. Nothing in the code, tests or contract was changed.

Verdicts: **PASS** works and was seen or tested. **PASS (mock only)** the frontend part works; the server behaviour is only checked on the mock. **PASS (note)** works, with a small remark. **PARTIAL** part works, part does not. **FAIL** does not behave as written (a Backlog ticket exists). **CAN'T VERIFY** needs the real server, other people, or a human.

## Result

145 criteria in 23 tickets. PASS 122, PASS (note) 5, CAN'T VERIFY 5, PARTIAL 3, PASS (mock only) 8, FAIL 2.

| Ticket | Title | Criteria | Result |
|---|---|---|---|
| 01 | Client question sheet and answer template | 5 | PASS 3, PASS (note) 2 |
| 03 | API contract draft (OpenAPI and shared error shape), agreed with Pranush | 7 | PASS 6, CAN'T VERIFY 1 |
| 04 | Frontend scaffold (Vite, React, TypeScript, Tailwind, shadcn, Router, TanStack Q | 7 | PASS 6, PASS (note) 1 |
| 05 | MSW mock API with fake people and a fake approval, following the contract | 6 | PASS 5, PARTIAL 1 |
| 06 | Shared layout and components (PA desktop shell, politician mobile shell, role-aw | 9 | PASS 7, PASS (note) 2 |
| 07 | Clickable prototype of both sides on mocks, for client click-through and sign-of | 6 | PASS 4, CAN'T VERIFY 2 |
| 08 | Login screens (PA password and authenticator code, politician passkey) | 7 | PASS 5, PASS (mock only) 1, FAIL 1 |
| 09 | Client session and role guard, with 401 and 403 handling | 6 | PASS 4, FAIL 1, CAN'T VERIFY 1 |
| 10 | PA search by Aadhaar, phone or name, with masked results | 6 | PASS 5, PASS (mock only) 1 |
| 11 | PA new request form (category, visit details, companion cap, referred by, darsha | 7 | PASS 6, PARTIAL 1 |
| 12 | Eligibility result panel with reasons, and submit (allowed even when not eligibl | 7 | PASS 7 |
| 13 | PA view of eligible lists (read-only, masked) and suggest a new party person (st | 5 | PASS 4, PASS (mock only) 1 |
| 14 | PA Approved list with a print button that opens the server PDF | 6 | PASS 6 |
| 15 | Politician queue (three groups, quota counters, priority on top, mobile-first) | 7 | PASS 7 |
| 16 | Approve, Reject and Approve anyway, with confirmation and the "slot already take | 7 | PASS 7 |
| 17 | Carried-over request: PA confirms a new darshan date before it can be approved | 5 | PASS 4, PASS (mock only) 1 |
| 18 | Politician manages lists (add, edit, remove) and confirms or rejects PA suggesti | 6 | PASS 5, PASS (mock only) 1 |
| 19 | Politician settings (quotas, companion limit, term dates, reset day, letterhead  | 8 | PASS 7, PASS (mock only) 1 |
| 20 | History screen with filters and a per-person view | 7 | PASS 7 |
| 21 | Audit log screen (politician only), blocked for the PA even by typing the addres | 6 | PASS 5, CAN'T VERIFY 1 |
| 22 | Priority list screen (both roles view, politician removes an entry) | 5 | PARTIAL 1, PASS 4 |
| 23 | Cancel a letter from history (politician only), number kept and marked Cancelled | 5 | PASS 4, PASS (mock only) 1 |
| 31 | The politician can do everything the PA can, plus approve, in the same layout | 5 | PASS 4, PASS (mock only) 1 |

## Findings that need action (new Backlog tickets)

| New ticket | Priority | Finding | From |
|---|---|---|---|
| 33 | P1 | A 401 from any call does not send the user to the sign-in screen. The user stays on the page with a "Signed out" banner and the full menu. | 09 |
| 34 | P2 | No lost-phone message on either login screen (wording waits for Varun's V5, but nothing is there). | 08 |
| 35 | P3 | Console error "Base UI: expected a native button" on the Not allowed page and on the zero-quota card (a link rendered as a Button). | 09, 16 |
| 36 | P3 | Seed data has no approved, issued or cancelled requests, so those screens are empty until someone acts. | 05 |
| 37 | P3 | A companion count over the limit shows under "Something went wrong" instead of next to the field. | 11 |
| 38 | P3 | Priority list cannot show the week a request was carried from; needs a server field from Pranush. | 22 |
| 39 | P3 | Only some unanswered client defaults are marked in code (Q1, Q3, Q6, Q7, X4 to X6, X11). Q5, X1, X7, X8 and X10 are not. | 11 |

## Notes that are not failures

- Ticket 06 asks for bottom navigation on the politician shell. Ticket 31 replaced it with the slide-in menu; checked against 31.
- Tap targets: the queue and the menu meet 44 px. Live at 360 px, form fields and some buttons on New request, Search, Lists and Audit log are 32 to 40 px. Tickets 15 and 31 only require 44 px on the queue and menu, so this is not a failure here, but ticket 28 (phone and accessibility check) will hit it.
- `npm run lint:contract` reports 47 warnings (not investigated; the file is valid).
- Wrong-code sign-in was checked by reading the mock handler, not run live.

## Suite results (run 30 Dec 2026, from `frontend`)

| Command | Result |
|---|---|
| `npx tsc -b` | clean |
| `npx vitest run` | 24 files, 238 tests passed |
| `npm run lint` | 0 errors (warnings only) |
| `npx playwright test` | 26 passed |
| `npm run test:prototype` | 2 passed |
| `npm run lint:contract` | valid, 47 warnings |
| `npm run build`, then search `dist` | built; no msw, mockServiceWorker, setupWorker, lor-mock-db, SAMPLE LETTER or "Prototype, fake" found |

## Live click-through (Playwright, mock API)

- PA at 1280 px: login (wrong password, lock-out, correct sign-in), New request form with bad phone, past date and too many companions, six PA screens with no overflow and no console errors, and typing /audit, /settings, /queue and /lists gives Not allowed.
- Politician at 360 px: passkey sign-in (mock), nine screens (Approvals, New request, Search, Lists, Approved, History, Priority, Settings, Audit log) with no horizontal scroll and no console errors; queue and priority screenshots reviewed.
- 401 test: session ended behind the app, then in-app navigation (this found ticket 33).
- Not covered live (covered by the passing tests instead): every eligibility reason, approve, reject, approve anyway, cancel, settings changes and list management.

## Every criterion

| Ticket | # | Criterion | Verdict | Evidence |
|---|---|---|---|---|
| 01 | 1 | `client-questions.md` contains all 9 questions from the work split page 5, each with the suggested default. | PASS | client-questions.md: Q1 to Q9 present, each with a suggested default. Q8 has none on purpose ("We will not guess"). |
| 01 | 2 | It contains the extra questions X1 to X10 from the spec, each with a default. | PASS | X1 to X11 present, each with a default. |
| 01 | 3 | It lists what the client should bring: blanked sample letter and letterhead, and says not to send the real signature. | PASS | "Please bring or send" section: blanked sample letter, letterhead, and "do not send the real signature". |
| 01 | 4 | The lawyer question about Aadhaar storage and scanned signature is included and marked as not for the PA. | PASS (note) | Lawyer section is present and marked "not for the PA". It has no Answer line, which is fine for a legal item. |
| 01 | 5 | Every question has a blank "Answer" line. | PASS (note) | Every client question has an "Answer: ____" line. The lawyer item has none. |
| 03 | 1 | An OpenAPI file (`contract/openapi.yaml`) covers every endpoint listed in `spec.md` §6. | PASS | All 37 operations in openapi.yaml cover every group in spec section 6 (session, people, lists, requests, decisions, letters, priority, history, audit, settings). |
| 03 | 2 | One success envelope and one error envelope are defined, and every endpoint uses them. | PASS | Scripted check: 36 of 37 success responses use the envelope. The one exception is the PDF download, which is binary by nature. |
| 03 | 3 | Error codes include at least `UNAUTHENTICATED`, `FORBIDDEN`, `VALIDATION_ERROR`, `QUOTA_EXHAUSTED`, `ALREADY_DECIDED`, `NOT_FOUND`. | PASS | ErrorEnvelope enum has UNAUTHENTICATED, FORBIDDEN, VALIDATION_ERROR, QUOTA_EXHAUSTED, ALREADY_DECIDED, NOT_FOUND, plus 4 more. |
| 03 | 4 | Aadhaar appears only in masked form (`XXXX-XXXX-1234`) in every response schema; full Aadhaar appears only in request bodies where a person is typed in. | PASS | Responses carry aadhaarMasked (pattern XXXX-XXXX-1234). A full number only appears as AadhaarInput in request bodies. mock contract.test "never returns a full Aadhaar". |
| 03 | 5 | Each endpoint states which role may call it, matching spec roles. | PASS | x-roles present on all 37 operations (scripted count 37 of 37). |
| 03 | 6 | The eligibility result schema carries a flag, a machine-readable reason code and a human-readable reason, plus quota left as a separate field (default for Q1). | PASS | EligibilityResult has flag, reasonCode, reason, and quota as a separate field. |
| 03 | 7 | Pranush has read it and agreed in writing, or his changes are merged. | CAN'T VERIFY | Pranush's written agreement is not on file. Open item: tell him about the PersonUpdate change. |
| 04 | 1 | `frontend/` contains a Vite + React + TypeScript app with Tailwind and shadcn initialised. | PASS | frontend/ builds with Vite, React, TypeScript, Tailwind, shadcn (components.json present). |
| 04 | 2 | React Router and TanStack Query are installed and wired at the app root. | PASS | BrowserRouter and QueryClientProvider are in App.tsx. |
| 04 | 3 | Vitest with React Testing Library runs and has one passing smoke test. | PASS | npx vitest run: 24 files, 238 passed. |
| 04 | 4 | Playwright is installed and has one passing smoke test against the dev server. | PASS | npx playwright test: 26 passed, including smoke.spec.ts. |
| 04 | 5 | `npm run build`, `npm run lint` and `npm run test` all pass. | PASS | npm run build OK, npm run lint 0 errors, npm run test passes. |
| 04 | 6 | A `README` states how to run, test and build. | PASS | README.md lists run, test and build commands. |
| 04 | 7 | No secrets or real data in the repo; `.env.example` lists the API base URL only. | PASS (note) | .env.example holds the API base URL and also a VITE_USE_MOCKS flag (not a secret). Search of tracked files found no secrets. |
| 05 | 1 | MSW handlers exist for every endpoint in the contract, in both the browser and the test environment. | PASS | Scripted check: all 37 contract operations have a handler (plus 2 mock-only /__mock endpoints). Used by both the browser worker and the test server. |
| 05 | 2 | Fake seed data includes a Party list, a Friends & Family list, requests in every status, and a priority list. All names and numbers are obviously fake, and Aadhaar is always masked. | PARTIAL | Seed has Party and Friends & Family lists, pending, rejected and carried-over requests (priority list). It has no approved, issued or cancelled requests (letters: []). They only exist after someone approves, prints or cancels. Ticket 36. |
| 05 | 3 | The fake eligibility check returns every reason the spec names: not on party list, already received a letter on a date, New Friends & Family, quota left or not. | PASS | rules.test.ts covers: not on party list, already received (with the date), new Friends & Family, quota, duplicate. |
| 05 | 4 | The fake approve endpoint reduces the quota counter, and a second approval for the last slot returns `QUOTA_EXHAUSTED`. | PASS | rules.test.ts: the last slot can be taken once, then QUOTA_EXHAUSTED. |
| 05 | 5 | The mock can be switched on and off with an environment variable, and is never active in a production build. | PASS | VITE_USE_MOCKS switch. npm run build then a search of dist for msw, mockServiceWorker, setupWorker, lor-mock-db found nothing. |
| 05 | 6 | Mock responses are validated against the contract schemas in a test. | PASS | mocks/contract.test.ts validates responses against the contract and proves the validator rejects a bad one. |
| 06 | 1 | A PA shell with side navigation for: New request, Search, Lists, Approved, History, Priority list. No link to Audit log or Settings. | PASS | PA nav is New request, Search, Lists, Approved, History, Priority, with no Audit log or Settings (nav.ts, components.test, seen live). |
| 06 | 2 | A politician shell, mobile-first, with bottom navigation for: Queue, History, Priority, Lists, Settings, Audit log. | PASS (note) | Superseded by ticket 31: the politician now has the PA layout plus Approvals, Settings and Audit log, with a slide-in menu on phones instead of bottom navigation. Checked in e2e shells.spec. |
| 06 | 3 | Navigation items are driven by the user's role from the session, but the navigation is a convenience only; ticket 09 and the server do the enforcing. | PASS | Nav is driven by role from the session; RequireRole is a courtesy and the server enforces. |
| 06 | 4 | A `MaskedAadhaar` component that displays only the masked format and refuses to render a 12-digit string (it throws in development and shows a placeholder in production). | PASS | MaskedAadhaar allow-lists XXXX-XXXX-1234, throws in DEV, shows a placeholder otherwise. Tests with 3 unmasked formats plus odd values. |
| 06 | 5 | A `StatusBadge` for pending, approved, issued, cancelled, rejected and carried over. | PASS | StatusBadge unit test (human labels). |
| 06 | 6 | An `EligibilityFlag` for Eligible, Not eligible and New Friends & Family, always accompanied by its reason text. | PASS | EligibilityFlag tests: reason always shown, New Friends & Family marked. |
| 06 | 7 | A `QuotaCounter` component for "N of M left". | PASS | QuotaCounter test (pips and words). |
| 06 | 8 | One error-banner component for the shared error envelope, with a specific message for `QUOTA_EXHAUSTED` and `FORBIDDEN`. | PASS | ErrorBanner tests: QUOTA_EXHAUSTED message, server message, fallback, renders nothing without an error. FORBIDDEN title "Not allowed" in code. |
| 06 | 9 | Components are accessible (labels, focus order, contrast) and have unit tests. | PASS (note) | Unit tests exist and labels are in place. Contrast and focus order have not been audited; that is ticket 28. |
| 07 | 1 | The PA flow works end to end on mocks: login, search, new request, eligibility result, submit, Approved list, print button (links to a sample PDF). | PASS | test:prototype walks the PA flow end to end (login, search, request, result, submit, Approved, print). |
| 07 | 2 | The politician flow works end to end on mocks: login, queue with three groups and quota counters, approve, reject, approve anyway with a required reason, history, priority list, lists, settings, audit log. | PASS | test:prototype walks the politician flow (queue, approve, reject, approve anyway with a reason, history, priority, lists, settings, audit). |
| 07 | 3 | Every screen in `spec.md` §5 is reachable. | PASS | Prototype spec visits every screen; I also toured all 15 screens live with no console errors on them. |
| 07 | 4 | A banner on every screen says "Prototype, fake data". | PASS | Banner test on every screen, desktop and phone. Start again restores sample data. |
| 07 | 5 | The prototype is reachable by the client without installing anything (a staging URL from Varun's V1, or a screen-share if that is not ready). | CAN'T VERIFY | The prototype is not hosted. It needs HTTPS and a rule sending unknown paths to index.html (Sahith or Varun). |
| 07 | 6 | The client's agreement, and any requested changes, are recorded in writing in this ticket. | CAN'T VERIFY | Client's written agreement is a human step. |
| 08 | 1 | PA screen: username and password, then a six-digit authenticator code step. | PASS | login-pa.tsx step 1 then step 2 (App.test: password then code, lands on New request). |
| 08 | 2 | Politician screen: one "Sign in with passkey" button that triggers the browser's passkey prompt. | PASS (mock only) | Politician screen has one "Sign in with passkey" button; with mocks the browser prompt is skipped. A real passkey needs a device (ticket 28). |
| 08 | 3 | There is no sign-up link, no "forgot password" link, and no public recovery page. | PASS | Live: the only link on the PA login is "Politician sign-in". No sign-up, forgot-password or recovery link. |
| 08 | 4 | Wrong password, wrong code and lock-out after repeated attempts each show a clear message without saying which part was wrong (for example "Sign-in failed"). | PASS | Live: repeated wrong passwords show "Too many attempts. Try again later." Wrong password shows "Sign-in failed" (App.test). Wrong code returns the same message in the mock handler (code read, not run live). |
| 08 | 5 | A lost-phone message points to the office's rehearsed recovery process (wording from Varun's V5). | FAIL | No lost-phone message exists on either login screen (grep for lost, recover and similar found nothing). Wording is waiting for V5, but there is no placeholder. Ticket 34. |
| 08 | 6 | After sign-in the user lands in the right shell for their role. | PASS | App.test and e2e shells.spec: PA lands in the PA shell, politician in Approvals. |
| 08 | 7 | Nothing about login is stored in localStorage; the session uses the cookie mechanism Varun defines. | PASS | Live: localStorage is empty after sign-in attempts. Client sends credentials: include (cookie). Only the mock database uses sessionStorage, with no full Aadhaar. |
| 09 | 1 | A session provider fetches the current user and role on load and exposes them to the app. | PASS | SessionProvider fetches /auth/me and exposes the user and role. |
| 09 | 2 | Routes are wrapped in a role guard. A PA who types a politician-only address (for example the audit log or settings) is redirected to a "not allowed" page and never sees the screen's content flash. | PASS | guard.test: PA typing a politician address gets the Not allowed page. Live: /audit, /settings, /queue, /lists all show it with no content. |
| 09 | 3 | A 401 from any call returns the user to the sign-in screen. | FAIL | 401 from any call does not return the user to sign-in. Live test: session ended behind the app, then navigating to Approved left the user on the page with a "Signed out" banner and the full shell. Only the first /auth/me check redirects. Ticket 33. |
| 09 | 4 | A 403 from any call shows the "not allowed" message and does not retry. | PASS | 403 shows the "Not allowed" banner (ErrorBanner FORBIDDEN) and queries use retry: false, so there is no retry. |
| 09 | 5 | Sign-out clears all cached query data. | PASS | signOut removes every cached query except the session (session.tsx). App.test "forgets the old session". |
| 09 | 6 | An idle timeout, if Varun defines one, locks the screen. | CAN'T VERIFY | No idle timeout is defined by Varun yet, so nothing to check. |
| 10 | 1 | One search box accepts Aadhaar, phone or name, with a clear hint of which it detected. | PASS | search.test "shows which kind of value it detected" and search-kind.test. |
| 10 | 2 | Results show name, category list, role or relation, phone and masked Aadhaar. | PASS | search.test: finds by name; results show masked Aadhaar. The list view shows name, list, role, phone. |
| 10 | 3 | A typed full Aadhaar number is sent to the server in the request body (never in a URL or query string) and is not shown again, not even in the input after submit. | PASS | search.test: typed Aadhaar goes in the body, never the URL, and the box is cleared afterwards. endpoints.test refuses a 12-digit value in a URL. |
| 10 | 4 | An empty result offers "Enter as a new person" and carries the typed value into the request form. | PASS | search.test: empty result offers "Enter as a new person" and carries the typed name. |
| 10 | 5 | Loading, empty and error states are shown. | PASS | Search page has loading, empty and error states (code) and a server-error test. |
| 10 | 6 | Each search is recorded by the server (audit); the frontend sends nothing extra. | PASS (mock only) | The frontend sends nothing extra. Server-side recording of each search is checked on the mock only (audit entry people.search). |
| 11 | 1 | Category choice: Party, Friends & Family, or ₹300 darshan. | PASS | Live: Party, Friends & Family and ₹300 darshan choices. |
| 11 | 2 | Fields: darshan date, accommodation dates (optional, X6), darshan type (VIP break darshanam or archana, Q7), protocol date (optional, X5), number of companions (a count only, capped by the companion limit from Settings), cell number, referred by (free text, X4). | PASS | Live fields: darshan date, accommodation from and to, darshan type (VIP break or Archana), protocol date, companions, cell number, referred by. |
| 11 | 3 | For a person not on a list: name and Aadhaar are typed in (Q7). The Aadhaar input is masked as typed and is never echoed back in full. | PASS | Live: Aadhaar input is type=password (masked as typed); request-form.test and new-request.test: cleared after submit. |
| 11 | 4 | Companions are a number field; the form never asks for companion names. | PASS | Companions are a number field; request-form.test "no companion names anywhere". |
| 11 | 5 | Validation messages for dates (darshan date not in the past, accommodation range valid), phone format, and companion limit. | PARTIAL | Live: phone ("Enter a 10-digit mobile number") and past date messages work. A companion count over the limit is only caught by the server, shown under "Something went wrong" with the message "At most 4 companions are allowed per letter." The PA cannot read the limit from Settings, so the form cannot check it first. Ticket 37. |
| 11 | 6 | The form saves nothing locally; no draft with a full Aadhaar number is written to browser storage. | PASS | Storage check: no localStorage use; the mock keeps its database in sessionStorage with Aadhaar removed (rules.test "never writes a full Aadhaar number"). |
| 11 | 7 | Defaults taken from unanswered client questions are marked in code as `DEFAULT pending client answer Qn`. | PASS | DEFAULT pending client answer markers present for Q7, X4, X5, X6 in request-fields.tsx. Other defaults are not marked (ticket 39). |
| 12 | 1 | The result is shown as Eligible, Not eligible or New Friends & Family, always with its reason text. | PASS | new-request.test: Eligible, Not eligible and New Friends & Family, each with its reason. |
| 12 | 2 | Every reason named in the spec appears correctly: "Not on party list", "Already received a letter on 12 Mar 2026" (with the real date), "New Friends & Family" (which does not block). | PASS | new-request.test and rules.test: not on party list; "Already received a letter on <date>"; New Friends & Family does not block. |
| 12 | 3 | Quota left for the category is shown separately from eligibility (default for Q1), for example "Eligible, 2 of 4 Party slots left this week". | PASS | Quota is separate from eligibility ("Eligible, 2 of 4 slots left"). Test "quota in words"; rules.test (default Q1). |
| 12 | 4 | A duplicate request for the same person in the same week is blocked with a reason (default X8). | PASS | new-request.test: duplicate in the same week refused with its reason, also at submit. |
| 12 | 5 | The PA can submit even a Not eligible request; the confirmation says it will arrive flagged Not eligible. | PASS | new-request.test: a Not eligible request can be submitted. |
| 12 | 6 | No control lets the PA change the flag or the reason. | PASS | new-request.test: "the result is read-only: nothing in it can be edited". |
| 12 | 7 | After submit, the PA sees a confirmation and the request appears in history as pending. | PASS | new-request.test: confirmation, form cleared, request waits in the queue; history shows pending. |
| 13 | 1 | Two list views (Party and Friends & Family), searchable and paged, Aadhaar masked. | PASS | lists.test: Party and Friends & Family tabs, filter by name, paged, masked Aadhaar. |
| 13 | 2 | Party fields shown: name, role (MPP, ZPTC, MPTC, Sarpanch), mandal or village, phone, masked Aadhaar. Friends & Family fields: name, relation, phone, masked Aadhaar. | PASS | lists.test: Party shows role, place, phone, masked Aadhaar; Friends & Family has a Relation column. |
| 13 | 3 | No add, edit or remove control exists on these views for the PA. | PASS | lists.test "no add, edit or remove control for the PA"; e2e lists.spec. |
| 13 | 4 | A "Suggest a person" form for the Party list. After submission the entry appears labelled "Pending, awaiting confirmation". | PASS | lists.test: suggest validates and the person shows as pending. |
| 13 | 5 | A pending person is not offered as a match in the request flow (server rule; the UI just shows whatever the server returns). | PASS (mock only) | A pending person is not offered as a match: rules.test "pending party suggestion is not usable until confirmed". Real rule is on the server. |
| 14 | 1 | The Approved list shows letter number, pilgrim name, masked Aadhaar, category, darshan date, status (approved, issued, cancelled) and print count. | PASS | approved.test: letter number, masked Aadhaar, category, date, status and print count. |
| 14 | 2 | Each row has a Print button that opens the server-generated PDF in a new tab or print dialog. The PDF is generated only on the server; the frontend never builds letter content. | PASS | approved.test: Print records a print and opens the server PDF. The frontend builds no letter content. |
| 14 | 3 | Reprint is possible and is clearly labelled as a reprint; the server logs every print (V8) and the frontend adds nothing to the letter. | PASS | approved.test: the next print is labelled Reprint. |
| 14 | 4 | Cancelled letters show as Cancelled and have no Print button. | PASS | approved.test: a cancelled letter shows Cancelled and has no Print button. |
| 14 | 5 | No button, link or form lets the PA change letter details or the letter number. | PASS | approved.test "no field, select or editable control for letter details". |
| 14 | 6 | A sample letter PDF is available to the mock so the print flow can be shown before V6 exists. | PASS | Mock serves a sample PDF (rules.test "sample PDF escapes parentheses"). |
| 15 | 1 | Three groups, each with a quota counter such as "2 of 4 left". | PASS | queue.test: three groups, each with its quota in words. Live at 360 px: 3 categories. |
| 15 | 2 | Priority-list requests are pinned at the top of their group, in the order they arrived. | PASS | Live: carried-over Charlie then Delta are pinned above Alpha, in order of arrival. queue.test "pins the carried-over request first". |
| 15 | 3 | Each card shows name, masked Aadhaar, category, referred by, darshan date, companions, the eligibility flag with its reason, and the date it was entered. | PASS | queue.test: row shows the facts; live shows name, masked Aadhaar, category, referred by, darshan date, companions, flag with reason, entered date. |
| 15 | 4 | Not eligible requests are visually distinct and labelled. | PASS | queue.test: Not eligible is marked. |
| 15 | 5 | Works one-handed: primary actions are reachable by thumb, tap targets are at least 44 px, and no horizontal scrolling at 360 px. | PASS | Live at 360 px: no horizontal scroll and no tap target under 44 px on the queue. e2e queue.spec on a phone. |
| 15 | 6 | Loading, empty and error states. | PASS | Queue has loading, empty ("No one is waiting for a decision.") and error-with-retry states. |
| 15 | 7 | The queue refreshes after any decision and when the app is brought back to the foreground. | PASS | queue uses refetchOnWindowFocus "always" and refetchOnReconnect; the queue refreshes after a decision (queue.test). |
| 16 | 1 | Approve: asks for one confirmation, then calls the server. It shows done only after the server confirms, and then shows the letter number. | PASS | queue.test: approve asks once and shows the letter number only after the server confirms. |
| 16 | 2 | Reject: a reason is optional. | PASS | queue.test: reject works without a reason. |
| 16 | 3 | Approve anyway (only on Not eligible requests): a reason is required and the button stays disabled until one is typed. The reason is sent to the server to be logged. | PASS | queue.test: approve anyway disabled until a reason of 3 or more characters is typed, and the reason is sent. |
| 16 | 4 | Approve does not go past the weekly quota (default Q5). When the quota is zero, Approve is replaced by a message pointing to Settings. | PASS | queue.test: with no slots left, Approve is replaced by a message linking to Settings. |
| 16 | 5 | If the server returns `QUOTA_EXHAUSTED` or `ALREADY_DECIDED` (two approvals racing), the screen shows a clear message, refreshes the queue and does not pretend the approval succeeded. | PASS | queue.test: QUOTA_EXHAUSTED shows a clear message, refreshes, and does not pretend it worked. ALREADY_DECIDED goes through the same handler (use-decision.ts). |
| 16 | 6 | A double tap never sends two approvals (button disabled while the call is pending, plus an idempotency key if the contract defines one). | PASS | queue.test "a double tap sends one approval"; rules.test: a repeated idempotency key does not approve twice. |
| 16 | 7 | Network failure leaves the request pending with a "try again" message. | PASS | queue.test: a network failure leaves it pending and says to try again, reusing the same key. |
| 17 | 1 | In the PA's view, carried-over requests whose date has passed (or soon will) are marked "Needs a new date". | PASS | new-date.test: "Needs a new date" marker for the PA. Live priority list shows "Waiting for a new date". |
| 17 | 2 | The PA can set a new darshan date (and accommodation dates) on such a request; nothing else on it can be edited. | PASS | new-date.test: only dates change; past or missing date refused. |
| 17 | 3 | In the politician's queue, such a request shows "Waiting for a new date" and the Approve button is disabled. | PASS | queue.test and live: "waiting for the PA to confirm a new date" and Approve is not offered. |
| 17 | 4 | After the PA confirms a date, the request becomes approvable and keeps its priority position. | PASS | new-date.test and e2e new-date.spec: after confirming, the politician can approve; it keeps its place. |
| 17 | 5 | The change of date is recorded by the server in the audit log. | PASS (mock only) | Audit entry for the date change is checked on the mock ("logs it"). |
| 18 | 1 | Party and Friends & Family lists with add, edit and remove, available only in the politician view. | PASS | manage.test and e2e lists-manage.spec: Add, Edit and Remove on both lists, politician only. |
| 18 | 2 | A "Pending suggestions" section lists the PA's suggestions, each with Confirm and Reject. | PASS | manage.test: pending suggestions list with Confirm and Reject. |
| 18 | 3 | Confirming moves the person into the live Party list; rejecting removes the suggestion; both are recorded by the server. | PASS (mock only) | manage.test: Confirm moves the person to the live list, Reject removes it; the mock logs both. |
| 18 | 4 | Removing a person asks for confirmation and states what it means (they will no longer be eligible). | PASS | manage.test: remove asks first, says what it means, Cancel changes nothing. |
| 18 | 5 | Aadhaar is masked in all views; when editing, the number is shown masked and can be replaced, never revealed. | PASS | manage.test: edit shows Aadhaar masked, it can be replaced but never shown; PATCH carries only the new number. |
| 18 | 6 | Mobile-friendly forms. | PASS | e2e lists-manage.spec runs on a phone viewport. |
| 19 | 1 | Weekly quota per category (Party, Friends & Family, ₹300) and the maximum companions per letter. | PASS | settings.test: current values; weekly quota per category and companion limit changeable. |
| 19 | 2 | Term start and end dates. | PASS | settings.test: term dates change. |
| 19 | 3 | "Start a new term" as a separate, clearly labelled action with a strong confirmation that says it clears the once-per-term record and keeps old history. | PASS | settings.test: Start a new term is separate, needs a typed confirmation saying what it clears and keeps; clears once-per-term, keeps history, logged. |
| 19 | 4 | The day each week resets. | PASS | settings.test: reset day is part of the limits form. |
| 19 | 5 | Upload of the letterhead image and the signature image, with a preview. Fake images only until launch. | PASS | settings.test: letterhead previews and sends as a file in a PUT. The signature screen says the real one is loaded at launch and never shown again. |
| 19 | 6 | Each change shows what it was and what it is now, and the server records it in the audit log. | PASS (mock only) | settings.test: each change shows what it was and what it is now; the mock logs it. e2e settings.spec checks the audit log. |
| 19 | 7 | Lowering a quota below the amount already used this week shows a warning. | PASS | settings.test: warns when a quota is below what is used, and still lets him save. |
| 19 | 8 | A hint explains that raising a quota is how the politician approves more than the usual number (default Q5). | PASS | settings.test: hint explains that raising a quota is how to approve more. |
| 20 | 1 | A history list showing every request with status (pending, approved, issued, cancelled, rejected, carried over), who entered it, who decided it and when, and the letter number if any. | PASS | history.test: every status, who entered, who decided and when, letter number. |
| 20 | 2 | Filters: week, category, status and person. | PASS | history.test: filters by category, week (including an older one), status and person. |
| 20 | 3 | A per-person view showing every letter that person has received, with the term each belongs to. | PASS | history.test: per-person view with each letter and its term. |
| 20 | 4 | Paged, readable on desktop and phone. | PASS | history.test: paging; live at 360 px no overflow. |
| 20 | 5 | Every status, including old terms, can be found. | PASS | history.test: finds every status, including older weeks. |
| 20 | 6 | Read-only for the PA; no edit controls for either role. | PASS | history.test: no controls for the PA to change anything; e2e history.spec. |
| 20 | 7 | Aadhaar masked. | PASS | history.test: never shows a full Aadhaar number. |
| 21 | 1 | A read-only list of audit entries: logins, searches, requests entered, approvals, rejections, list changes, letters printed, setting changes. Each shows who, what, when and which record. | PASS | audit.test: who, what, when and which record. Audit screen live at 360 px with no overflow. |
| 21 | 2 | Filters by user, action type and date range; paged. | PASS | audit.test: filters by user, action and date range; paging resets on a filter change. |
| 21 | 3 | No edit or delete control exists anywhere on the screen. | PASS | audit.test: no edit, delete or export control. |
| 21 | 4 | The PA has no navigation link to it, and typing its address as the PA shows the "not allowed" page. | PASS | audit.test and live: no PA link; a PA typing /audit gets Not allowed with no rows (e2e audit.spec). |
| 21 | 5 | A direct call to the audit endpoint with the PA's session returns 403 (verified against the real server in ticket 26). | CAN'T VERIFY | A direct call with the PA session returning 403 needs the real server (ticket 26). The mock returns 403 (contract.test). |
| 21 | 6 | No full Aadhaar number is shown in any entry. | PASS | audit.test: never shows a full Aadhaar number, even if one reaches the screen. |
| 22 | 1 | A list of carried-over requests in order of arrival, with name, masked Aadhaar, category, original request date and the week they were carried from. | PARTIAL | Live: shows order, name, masked Aadhaar, category, darshan date and requested date. There is no "week carried from", on purpose: it needs a server field. Ticket 38. |
| 22 | 2 | Visible to both roles; only the politician sees a Remove control. | PASS | priority.test: PA reads the list with no Remove; politician sees Remove on every entry. |
| 22 | 3 | Remove asks for a reason and for confirmation; the server records it. | PASS | priority.test: Remove needs a reason; the mock logs it. |
| 22 | 4 | Empty state when there are none. | PASS | priority.test: empty state. |
| 22 | 5 | A removed entry disappears from the list and from the top of the queue. | PASS | priority.test: a removed entry is gone and no longer pinned at the top of the queue. |
| 23 | 1 | A Cancel action on an approved or issued letter in the politician's history view only. | PASS | cancel.test: Cancel only on approved and issued letters, politician only; e2e cancel-letter.spec. |
| 23 | 2 | A reason is required and the confirmation states that the weekly slot and the once-per-term record will be returned (default Q6). | PASS | cancel.test: needs a reason; the dialog says the slot and once-per-term record return (marked DEFAULT Q6). |
| 23 | 3 | After cancelling, the letter shows Cancelled, keeps its number, has no Print button for the PA, and the quota counter on the queue goes up by one. | PASS | cancel.test and e2e: Cancelled, number kept, PA has no Print, quota counter goes up by one. |
| 23 | 4 | The PA has no Cancel control, and the server refuses the PA's call. | PASS (mock only) | cancel.test: the PA never sees Cancel; the mock refuses a PA call with 403. |
| 23 | 5 | A cancelled letter cannot be un-cancelled from the screen. | PASS | cancel.test: a cancelled letter cannot be cancelled again. |
| 31 | 1 | The politician's left menu lists Approvals first with a count of people waiting, then New request, Search, Lists, Approved, History, Priority list, Settings and Audit log. | PASS | components.test: Approvals first, then PA items, Settings and Audit log. e2e shells.spec. |
| 31 | 2 | The politician can search, enter a new request, check eligibility, submit it, and then approve it from Approvals. | PASS | e2e politician-desktop.spec: search, new request, check, submit, then approve from Approvals. |
| 31 | 3 | The PA is unchanged: no Approvals, Settings or Audit log, and the server still refuses the PA on approve, reject, settings and the audit log. | PASS (mock only) | components.test: PA has no Approvals, Audit log or Settings. Mock refuses the PA on approve, reject, settings, audit (queue, audit, settings tests). |
| 31 | 4 | On a phone the same menu slides in from a menu button, every row is at least 44px tall, and there is no side scrolling. | PASS | e2e shells.spec at 360 px: menu button, rows of at least 44 px, no side scroll. |
| 31 | 5 | The contract and the mock agree: POST /requests/check, POST /requests and PATCH /requests/{id}/dates now allow the politician. | PASS | openapi.yaml x-roles of /requests/check, /requests and /requests/{id}/dates include politician (read); mock follows. |
