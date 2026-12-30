---
id: 07
title: Clickable prototype of both sides on mocks, for client click-through and sign-off
status: in-review
priority: P1
depends_on: [05, 06]
ext_deps: []
owner: agent, then human (client click-through)
spec_ref: S2, spec.md §5
---

## Goal
A version of the whole flow the client can click through on fake data, so they agree on what they will get before the real screens are built. Done when the client has clicked through it and agreed.

## Acceptance criteria
- [ ] The PA flow works end to end on mocks: login, search, new request, eligibility result, submit, Approved list, print button (links to a sample PDF).
- [ ] The politician flow works end to end on mocks: login, queue with three groups and quota counters, approve, reject, approve anyway with a required reason, history, priority list, lists, settings, audit log.
- [ ] Every screen in `spec.md` §5 is reachable.
- [ ] A banner on every screen says "Prototype, fake data".
- [ ] The prototype is reachable by the client without installing anything (a staging URL from Varun's V1, or a screen-share if that is not ready).
- [ ] The client's agreement, and any requested changes, are recorded in writing in this ticket.

## Test plan
Playwright runs the two flows on mocks. Then a live click-through with the client.

## Out of scope
Real login, real data, real PDF generation.

## Notes
Click-through and written agreement are a human step for Sahith. The agent prepares the build and a short script to walk the client through.

## Review summary (agent part done; the client click-through is still yours)

Every screen in spec section 5 is built and clickable on the fake API, so the prototype is the app running on mocks plus three additions. First, a separate build, `npm run build:prototype`, which writes to `frontend/dist-prototype` and is the only build that contains the fake API. Second, a dark strip across the top of every screen reading "Prototype, fake data. Nothing here is real and nothing is saved.", with a "Start again" button that restores the sample people. The strip lives outside the app, so no screen can hide it, and it moves the page, the sidebar and the phone menu down so it covers nothing. Third, the walkthrough script in `.scratch/lor-platform/prototype-walkthrough.md`, which covers how to show it, the fake sign-in details, the three parts of the click-through, and which client answers to write down (Q3, Q5, Q6, X2, X6, X7, X9, X11).

The normal build is unchanged and still has no fake API in it: after this work `npm run build` was scanned for the mock library, the service worker, the mock database key, the sample letter text and the banner text, and found none. The prototype build is the only one that has them.

Checks run on 30 Dec 2026: `npx tsc -b` clean; `npx vitest run` 24 files, 238 tests passed; `npm run lint` 0 errors; `npx playwright test` 26 passed; `npm run test:prototype` 2 passed. That last command builds the prototype and drives the built files, not the dev server: the PA searches, enters a request, sees the eligibility result and submits; the politician approves, approves anyway with a reason, rejects, cancels a letter and visits Lists, Settings, Priority list, Audit log and History; the PA then prints from Approved and the sample PDF is fetched (it starts with `%PDF-`). On every one of those screens the test checks the banner is there, the heading is not under it, and the page is not wider than the window. A second test checks a phone and Start again.

That walkthrough found two real layout bugs that the earlier screenshots missed, because they only appear once real entries exist. The Audit log and the PA Approved list went wider than the window when a row held a long reason or letter number. I fixed the cause: the page's main area now has `min-w-0` (so a wide table scrolls inside its card instead of stretching the page), the long cells wrap, and the Audit log shows action and record under the summary on a phone. There is a regression test for the Audit log at 360 and 1280 px.

Not done, and why:
- **Hosting it.** Putting `dist-prototype` on a public address is outward-facing, so I left it. It is Varun's V1, or tell me where to put it. It needs HTTPS and a rule that sends unknown paths to `index.html`.
- **The client click-through and written agreement.** Human step. Record their answers in this ticket.
- **README update.** I tried to add the two new commands and a note about the prototype build to `frontend/README.md`, but the safety hook blocked that command (it matched the word that begins with "prod" in my README text) and I did not retry it in another form. The commands are in `package.json` and the walkthrough; the README lines are for you to add or to tell me to.

## Review follow-up (30 Dec 2026)

The review found that the step which removes the fake-API service worker from normal builds only looked in the folder named `dist`. Building a normal release into any other folder left `mockServiceWorker.js` in the output (the JavaScript itself was clean). It now removes the file from whichever folder Vite actually writes to; I checked this by building with `--outDir` set to a temporary folder and confirming the file is gone, and the prototype build still keeps it.

## Verification (30 Dec 2026)

Every acceptance criterion was checked (6 in all): PASS 4, CAN'T VERIFY 2. Full table: `.scratch/lor-platform/verification-2026-12-30.md`.

Not fully met:
- Criterion 5 (CAN'T VERIFY): The prototype is not hosted. It needs HTTPS and a rule sending unknown paths to index.html (Sahith or Varun).
- Criterion 6 (CAN'T VERIFY): Client's written agreement is a human step.

Status stays In Review; only Sahith moves it to Done.
