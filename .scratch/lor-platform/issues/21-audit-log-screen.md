---
id: 21
title: Audit log screen (politician only), blocked for the PA even by typing the address
status: in-review
priority: P1
depends_on: [09]
ext_deps: [P1 (audit log), V3 (server permission)]
owner: agent
spec_ref: S7, spec §8
---

## Goal
The politician can read every recorded action. The PA cannot open it by any route.

## Acceptance criteria
- [ ] A read-only list of audit entries: logins, searches, requests entered, approvals, rejections, list changes, letters printed, setting changes. Each shows who, what, when and which record.
- [ ] Filters by user, action type and date range; paged.
- [ ] No edit or delete control exists anywhere on the screen.
- [ ] The PA has no navigation link to it, and typing its address as the PA shows the "not allowed" page.
- [ ] A direct call to the audit endpoint with the PA's session returns 403 (verified against the real server in ticket 26).
- [ ] No full Aadhaar number is shown in any entry.

## Test plan
Playwright on mocks: politician sees the log, PA is refused by typing the address. A second test against staging in ticket 26 asserts the server's 403.

## Out of scope
Making the log add-only in the database (P1, with a database login that cannot update or delete).

## Notes
This is the "done when" for S7: the PA cannot open the audit log, even by typing its address.

## Review summary

Built the read-only Audit log screen (politician only) with filters for who, action type and date range, paging at 25, and a defensive mask on any 12-digit number in an entry. The PA has no link to it, and typing `/audit` as the PA now shows a "Not allowed" page. To do that, the role guard now shows that page when a signed-in user opens the other role's screen, instead of quietly redirecting. I changed the old guard test that expected the redirect, because this ticket asks for the page. The server's 403 on a direct call is still ticket 26.

Checks run on 30 Dec 2026: `npx tsc -b` clean; `npx vitest run` 15 files, 148 tests passed; `npm run lint` 0 errors; `npx playwright test audit` 2 passed; desktop screenshot reviewed.

## Verification (30 Dec 2026)

Every acceptance criterion was checked (6 in all): PASS 5, CAN'T VERIFY 1. Full table: `.scratch/lor-platform/verification-2026-12-30.md`.

Not fully met:
- Criterion 5 (CAN'T VERIFY): A direct call with the PA session returning 403 needs the real server (ticket 26). The mock returns 403 (contract.test).

Status stays In Review; only Sahith moves it to Done.
