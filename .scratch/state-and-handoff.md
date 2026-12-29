# State and handoff

Written 30 Dec 2026, at the end of a long session. Read this first, then `.scratch/BOARD.md`, then the ticket you are about to touch. It is meant to let a new session carry on exactly where this one stopped.

## What this project is

A Tirupati darshan-letter (LOR) platform. A PA (assistant) enters requests and the politician approves or rejects them on his phone. The folder is `C:\Users\sahit\OneDrive\Desktop\ttd`. Sahith's slice is S1 to S8, which is the whole frontend. Pranush builds the FastAPI server and Varun builds staging and hosting.

- Frontend: `ttd\frontend` (React 19, Vite 8, Tailwind v4, shadcn on base-ui, TanStack Query, react-router, MSW mock API, Vitest, Playwright).
- API contract: `ttd\contract\openapi.yaml`. Types come from `frontend\src\api\schema.d.ts`, generated from it with `npm run gen:api`.
- Spec: `.scratch/lor-platform/spec.md`. Tickets: `.scratch/lor-platform/issues/NN-*.md`. Board: `.scratch/BOARD.md`.
- Repository: https://github.com/Pranushchandaka91/ttd (branch `main`). Last pushed commit is `0671cc0`. This handoff file was written after that commit, so it is not pushed yet unless a later commit says otherwise. Run `git status` first.

## Where things stand

Every screen for both roles is built and works against the mock API. Nothing talks to a real server yet.

- **In Review (23 tickets):** 01, 03 to 23, and 31. Waiting for Sahith to look and move them to Done. Only Sahith moves a ticket to Done.
- **Done (1):** 32, the visual redesign (done in another session).
- **Blocked (4):** 24, 25, 26, 27. They need Pranush's real endpoints and Varun's staging server. The reason is written on each ticket.
- **Backlog (4), human work, not mine to build:** 02 client meeting and answers, 28 real-phone and accessibility check, 29 training guides and handover checklist, 30 handover session.

The board and every ticket's frontmatter `status` were checked against each other on 30 Dec and agree. The frontmatter is the source of truth; update both in the same turn.

## Last verified checks

Run from `frontend`. All passed before the push:

- `npx tsc -b` clean
- `npx vitest run` 24 files, 238 tests passed
- `npm run lint` 0 errors (only warnings in files I did not touch)
- `npx playwright test` 26 passed
- `npm run test:prototype` 2 passed
- `npm run lint:contract` valid (47 warnings, not investigated)
- `npm run build`, then search `dist` for `msw|mockServiceWorker|setupWorker|lor-mock-db|SAMPLE LETTER|Prototype, fake`: nothing found

The README and board were edited after those runs, which does not affect code.

## What was done in the last stretch

1. Approvals redesign: flat, concise rows that open on tap, focus or hover, with a gentler hover delay.
2. Built tickets 21 (audit log), 19 (settings), 18 (lists management), 22 (priority list), 20 (history), 17 (set a new date), 23 (cancel a letter), and 07 (prototype build). Tickets 24 to 27 were marked Blocked.
3. Layout fixes so long tables fit at 360 px and 1280 px (Priority, Lists, History, Audit, Approved). The shell's main area needed `min-w-0`. Regression browser tests were added.
4. A fresh-context review found five issues. Four were fixed: the mock worker file left in a build written outside `dist`; a weak approve test; unsaved Settings edits wiped by an image upload; and a "carried from the week of" column that wrongly assumed Monday weeks (removed).
5. The fifth was a contract mismatch, decided by Sahith: editing a person is now a partial update. `openapi.yaml` has a new `PersonUpdate` schema (all fields optional, at least one required, Aadhaar only to replace it). Types regenerated, client and mock updated, a test added, noted on ticket 18.
6. README updated with the prototype and contract commands. Board got a status summary. Root `.gitignore` created. Repo initialised and pushed.

## Open items, in order of importance

1. **Tell Pranush about the contract change.** I cannot message him. Suggested wording: "`PATCH /lists/{list}/people/{personId}` is now a partial update. Send only the fields that changed, at least one. `aadhaar` is only sent when it is being replaced; if absent, keep the stored number. Name, phone and Aadhaar are no longer required on edit. Adding and suggesting a person are unchanged. See `PersonUpdate` in `contract/openapi.yaml`."
2. **Confirm with Pranush** the real server's audit action names (the audit filter assumes names such as `people.search`, `request.approved`, `letter.cancelled`), and whether the server can send the week a request was carried from (so the priority list can show it again).
3. **Ticket 07 sign-off.** The client click-through and their written agreement are human steps. The script is `.scratch/lor-platform/prototype-walkthrough.md`. Fake logins: PA `pa` / `demo-password` / code `123456`; politician uses the passkey button. The prototype is not hosted anywhere. Hosting it is outward-facing, so it is Sahith's or Varun's call (needs HTTPS and a rule sending unknown paths to `index.html`). Never host `dist-prototype` as the real app.
4. **Client answers still open:** Q3 (new date on a carried-over request), Q5 (approve past the quota), Q6 (cancel returns the slot), X11 (removal from the priority list), plus X2, X6, X7, X9. Defaults are built in and listed in the walkthrough.
5. **Review Varun's pull requests** and relay client answers to Pranush and Varun. These are standing duties, not tickets.
6. Unblocking 24 to 27 once real endpoints and staging exist: swap the mock for the real API, then run the PA forbidden-action sweep and the full-week simulation.

## Rules and gotchas worth remembering

- Follow the global workflow: one ticket at a time; In Progress, implement, run tests, then In Review with a short summary and test output. Work found along the way becomes a new Backlog ticket and is mentioned to Sahith. Show the command and output as proof; never weaken or skip a test.
- Never delete files, drop data, force-push or touch anything named with the word for the live environment without confirmation. A guard hook blocks these. It once blocked a shell command because the text contained that word in a README. Do not retry in another form; use the Edit or Write tool for file content and avoid that word in shell commands.
- The server is the real security boundary. Client guards and hidden menus are courtesies.
- Aadhaar is always masked on screen. A full number is never shown or stored on the client. Editing a person leaves Aadhaar out unless it is being replaced.
- The normal build must never contain the fake API. The prototype build is separate (`.env.prototype`, output `dist-prototype`).
- Windows 11. PowerShell 5.1 has no `&&`; Git Bash is available. Python 3.14, `uv`, Node 24.
- Test gotchas: the mock approve handler caches results by `idempotencyKey` across tests, so use `crypto.randomUUID()`. shadcn table cells do not wrap by default, so long text needs `whitespace-normal break-words`. Dialogs animate in, so wait about 500 ms before screenshots or tap-target checks. jsdom `textContent` has no space between a name and its badge.
- `App.test.tsx` once timed out under load and passed on rerun. If it fails alone, rerun it before investigating.
- The dev server on port 5173 is reused by Playwright. A background dev server (`VITE_USE_MOCKS=true npx vite --port 5173 --strictPort`) may still be running from this session; if the port is busy, stop it rather than starting another.
- Another session was working in parallel on tickets 31 (politician can do everything the PA can, plus approve) and 32 (visual redesign), and added test files such as `queue-header.test.tsx`, `auth-layout.test.tsx` and `login-pa.test.tsx`. Check `git log` and `git status` for their changes before assuming the tree is only mine.
- A helper script that moved tickets on the board lived in a session scratch folder and may be gone. If so, edit the ticket's `status` and the board line by hand, in the same turn.

## Suggested first moves next session

1. `git status` and `git log --oneline` to see what changed since `0671cc0`.
2. Read `.scratch/BOARD.md` and this file.
3. Ask Sahith what happened with the open items above (Pranush's reply, client answers, which In Review tickets he moved to Done).
4. Then pick the next work: new tickets from client feedback, or unblock 24 to 27 once the real endpoints exist.
5. Keep sessions short: one ticket per context, and suggest `/clear` after finishing one.
