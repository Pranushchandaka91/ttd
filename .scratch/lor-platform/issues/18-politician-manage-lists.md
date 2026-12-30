---
id: 18
title: Politician manages lists (add, edit, remove) and confirms or rejects PA suggestions
status: in-review
priority: P2
depends_on: [13]
ext_deps: [P2 (list management)]
owner: agent
spec_ref: S6, spec §2
---

## Goal
The politician is the only person who can change who is eligible. This screen gives him the controls.

## Acceptance criteria
- [ ] Party and Friends & Family lists with add, edit and remove, available only in the politician view.
- [ ] A "Pending suggestions" section lists the PA's suggestions, each with Confirm and Reject.
- [ ] Confirming moves the person into the live Party list; rejecting removes the suggestion; both are recorded by the server.
- [ ] Removing a person asks for confirmation and states what it means (they will no longer be eligible).
- [ ] Aadhaar is masked in all views; when editing, the number is shown masked and can be replaced, never revealed.
- [ ] Mobile-friendly forms.

## Test plan
Playwright on mocks. Test that the PA role sees none of these controls and that the server mock returns 403 for them.

## Out of scope
Storing and encrypting Aadhaar (V4).

## Notes
Friends & Family people are added automatically by the server on first approval, so the screen does not need an "add" button for that path, but the politician may still add one manually.

## Review summary

The politician's Lists screen (`/lists`) is the PA's Lists page with `manage` switched on: an "Add a person" button for whichever list is showing, Edit and Remove on every row, and Confirm and Reject on each pending suggestion. The PA's page is unchanged apart from sharing one person form (`person-form.tsx`, extracted from the old suggest dialog). Editing shows the Aadhaar masked and offers "Replace Aadhaar number"; an unreplaced number is never sent. Removing asks first and says the person will no longer be eligible while past letters and history are kept. The politician's dialogs use full-size Cancel buttons instead of the small close icon, so every control is at least 44 px on a phone.

Checks run on 30 Dec 2026: `npx tsc -b` clean; `npx vitest run` 17 files, 183 tests passed; `npx playwright test` 16 passed, including a 360 px run through confirm, edit, remove, and the PA seeing no controls and being refused at `/lists`. The mock server returns 403 to the PA for add, edit, remove, confirm and reject (tested). Also changed the audit screen's "Searches" filter to the prefix the mock logs (`people`); the real server's action names need confirming with Pranush.

## Contract change (30 Dec 2026, decided by Sahith)

A fresh-context review found that the contract made an edit require name, phone and Aadhaar, while the screen deliberately leaves the Aadhaar out unless it is being replaced (the full number is never held on screen). The contract now has a separate `PersonUpdate` schema for `PATCH /lists/{list}/people/{personId}`: every field is optional, only the fields sent are changed, an empty body is refused, and Aadhaar is sent only to replace it. `PersonInput` is unchanged for adding and suggesting. `schema.d.ts` was regenerated, the client uses `PersonUpdate`, and the mock refuses an empty edit. Checks: `npm run lint:contract` valid, `npx tsc -b` clean, `npx vitest run` 238 passed, `npx playwright test` 26 passed. Pranush must be told: see the note in the chat.

## Verification (30 Dec 2026)

Every acceptance criterion was checked (6 in all): PASS 5, PASS (mock only) 1. Full table: `.scratch/lor-platform/verification-2026-12-30.md`.

Status stays In Review; only Sahith moves it to Done.
