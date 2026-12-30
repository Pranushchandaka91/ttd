---
id: 29
title: Training guides (PA and politician) and a handover checklist covering account ownership
status: backlog
priority: P2
depends_on: [27]
ext_deps: [V9]
owner: agent drafts, human reviews
spec_ref: S8, Q9, spec Security "Clear control after handover"
---

## Goal
Two one-page guides in plain language, and a checklist that makes control of the system explicit at handover.

## Acceptance criteria
- [ ] A one-page PA guide: sign in, search, enter a request, read the result, print an approved letter, what to do if something looks wrong.
- [ ] A one-page politician guide: sign in with the passkey, the queue, approve, reject, approve anyway, settings, what to do if the phone is lost.
- [ ] Both are written in plain words, with screenshots of fake data only, and in the language the client chose (X3).
- [ ] A handover checklist lists every account and credential (hosting, database, backups, domain, email, authenticator, passkey recovery), who holds it, and what happens to the team's access (removed or logged), per Q9.
- [ ] The checklist includes the launch conditions from the work split, each ticked with evidence.
- [ ] The agreement on who fixes problems after launch, and for how long, is recorded in writing.

## Test plan
Ask someone who did not build it to follow each guide on staging.

## Out of scope
The payment split between the three of you (decide together, in writing, separately).

## Notes
Settle the lawyer question about real Aadhaar and the scanned signature before real data goes in.

## Progress (30 Dec 2026)
First draft written on branch `docs/ticket-29-training-guides`, in `guides/`: `pa-guide.md`, `politician-guide.md`, `handover-checklist.md`, with fake-data screenshots in `guides/img/`. Status stays `backlog` because the ticket depends on 27 (blocked) and external item V9, and the drafts are not reviewed.
- English only (default for X3, not yet answered by the client).
- The politician's lost-phone steps are left empty; they come from Varun's recovery process (V5).
- Spots that depend on staging or open client answers are marked in the text (Q3, Q5, Q6, X11, V2, V8). The test plan (someone who did not build it follows each guide on staging) is not done.
- The handover checklist rows are filled in; every answer column is blank on purpose.
