---
id: 19
title: Politician settings (quotas, companion limit, term dates, reset day, letterhead and signature)
status: in-review
priority: P2
depends_on: [06]
ext_deps: [P3 (settings and terms)]
owner: agent
spec_ref: S6, spec §9
---

## Goal
Every setting in spec section 9 can be changed on screen, by the politician only.

## Acceptance criteria
- [ ] Weekly quota per category (Party, Friends & Family, ₹300) and the maximum companions per letter.
- [ ] Term start and end dates.
- [ ] "Start a new term" as a separate, clearly labelled action with a strong confirmation that says it clears the once-per-term record and keeps old history.
- [ ] The day each week resets.
- [ ] Upload of the letterhead image and the signature image, with a preview. Fake images only until launch.
- [ ] Each change shows what it was and what it is now, and the server records it in the audit log.
- [ ] Lowering a quota below the amount already used this week shows a warning.
- [ ] A hint explains that raising a quota is how the politician approves more than the usual number (default Q5).

## Test plan
Playwright on mocks for each setting. Check the PA role cannot reach this screen (also covered in ticket 26).

## Out of scope
How the server applies the term reset (P3). Image storage and protection (Varun).

## Notes
The real signature is loaded here at launch, never before.

## Review summary

Built the Settings screen (politician only): weekly quota per category with this week's usage beside each, companions per letter, the day the week starts, and term dates, all saved together. After a save it lists each change as "was" and "now". Lowering a quota below what is already used shows a warning but still allows the save. A hint explains that raising a quota is how to approve more than the usual number. "Start a new term" is a separate section with a dialog that says it clears the once-per-term record and keeps history, and needs the phrase "new term" typed. Letterhead and signature are uploaded with a preview of the chosen file only, because the server never returns the signature.

Checks run on 30 Dec 2026: `npx tsc -b` clean; `npx vitest run` 16 files, 166 tests passed; `npm run lint` 0 errors; `npx playwright test` all passed, including a real-browser upload that then shows up in the audit log, and the PA being refused at `/settings`. The unit tests stub the upload request, because jsdom's FormData cannot go through Node's fetch; the browser test covers the real mock. Also updated `e2e/shells.spec.ts`, which expected the old redirect that ticket 21 replaced.

## Review follow-up (30 Dec 2026)

The review found a real bug: uploading a letterhead or signature reloaded the settings, which rebuilt the limits form and silently threw away quota edits that had not been saved. The form is now rebuilt only when a field it edits changes. A new test types a quota, uploads an image, and checks the typed value is still there; I confirmed that test fails on the old code.

## Verification (30 Dec 2026)

Every acceptance criterion was checked (8 in all): PASS 7, PASS (mock only) 1. Full table: `.scratch/lor-platform/verification-2026-12-30.md`.

Status stays In Review; only Sahith moves it to Done.
