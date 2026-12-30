---
id: 31
title: The politician can do everything the PA can, plus approve, in the same layout
status: in-review
priority: P1
depends_on: [06, 10, 11, 12, 14, 15]
ext_deps: [P1 (contract change: politician allowed on request check, create and date change)]
owner: agent
spec_ref: spec §1 roles
---

## Goal

Sahith asked that the politician is not limited to the approval screen. The politician gets every screen and action the PA has, in the same side-navigation layout, with Approvals (the queue of people waiting for a decision) at the top of the left menu, and the politician-only items (Settings, Audit log) below.

## Acceptance criteria

- [x] The politician's left menu lists Approvals first with a count of people waiting, then New request, Search, Lists, Approved, History, Priority list, Settings and Audit log.
- [x] The politician can search, enter a new request, check eligibility, submit it, and then approve it from Approvals.
- [x] The PA is unchanged: no Approvals, Settings or Audit log, and the server still refuses the PA on approve, reject, settings and the audit log.
- [x] On a phone the same menu slides in from a menu button, every row is at least 44px tall, and there is no side scrolling.
- [x] The contract and the mock agree: POST /requests/check, POST /requests and PATCH /requests/{id}/dates now allow the politician.

## Test plan

Unit tests for both menus, for the politician entering a request, and for the search button going to the politician's own New request path. Playwright: politician on a 1440px desktop enters a request and approves it; politician on a 360px phone opens the menu and every row is at least 44px.

## Out of scope

The politician's own Lists management (ticket 18), History (20), Priority (22), Settings (19) and Audit log (21) are still placeholders.

## Notes

This changes the spec: the entering person and the approving person can now be the same person, so separation of duties is no longer guaranteed. The audit log still records who did what. The three endpoints are owned by Pranush, so he must agree to the contract change before the real server is wired in (tickets 24 and 25).

## Review summary

One shared app shell replaces the separate PA and politician shells. The politician's pages reuse the PA screens under top level paths (/new, /search, /approved), and shared pages build their links from the current path so each role stays in its own area.

Checks run on 30 Dec 2026: `npx tsc -b` clean; `npx vitest run` 135 tests passed; `npm run lint` 0 errors; `npm run build` ok with no mock markers; `npx playwright test` 10 passed, including the two politician flows above.

## Verification (30 Dec 2026)

Every acceptance criterion was checked (5 in all): PASS 4, PASS (mock only) 1. Full table: `.scratch/lor-platform/verification-2026-12-30.md`.

Status stays In Review; only Sahith moves it to Done.
