---
id: 06
title: Shared layout and components (PA desktop shell, politician mobile shell, role-aware nav, masked Aadhaar, status badge, eligibility flag)
status: in-review
priority: P1
depends_on: [04]
ext_deps: []
owner: agent
spec_ref: S2, spec.md §4, §5
---

## Goal
Build the reusable pieces so every screen looks and behaves the same: two shells, one for the PA on a desktop and one for the politician on a phone, plus the small components used everywhere.

## Acceptance criteria
- [ ] A PA shell with side navigation for: New request, Search, Lists, Approved, History, Priority list. No link to Audit log or Settings.
- [ ] A politician shell, mobile-first, with bottom navigation for: Queue, History, Priority, Lists, Settings, Audit log.
- [ ] Navigation items are driven by the user's role from the session, but the navigation is a convenience only; ticket 09 and the server do the enforcing.
- [ ] A `MaskedAadhaar` component that displays only the masked format and refuses to render a 12-digit string (it throws in development and shows a placeholder in production).
- [ ] A `StatusBadge` for pending, approved, issued, cancelled, rejected and carried over.
- [ ] An `EligibilityFlag` for Eligible, Not eligible and New Friends & Family, always accompanied by its reason text.
- [ ] A `QuotaCounter` component for "N of M left".
- [ ] One error-banner component for the shared error envelope, with a specific message for `QUOTA_EXHAUSTED` and `FORBIDDEN`.
- [ ] Components are accessible (labels, focus order, contrast) and have unit tests.

## Test plan
Vitest and React Testing Library for each component. Playwright screenshot of both shells at desktop and 360 px widths.

## Out of scope
Any screen's content. Visual prototype sign-off (ticket 07).

## Notes
Use the shadcn MCP before hand-rolling anything and frontend-design for direction. Look for 21st.dev-style options only in the free registries.

## Review summary
Two shells (PA desktop with side nav, politician phone with bottom nav and sign out), `MaskedAadhaar` (allow-list: only `XXXX-XXXX-1234` is drawn), `StatusBadge`, `EligibilityFlag` (always with its reason), `QuotaCounter` (slot pips), `ErrorBanner`. Design tokens: radius capped at 4px, Geist Mono for data (`.data`), ink-teal accent, light theme only; see `frontend/DESIGN.md`. Checks: 102 Vitest tests pass; `tsc` clean; lint 0 errors; Playwright screenshots of both shells at 1440px and 360px; 6 bottom-nav targets all at least 56px tall, no horizontal overflow. A fresh-context review found 10 problems (sign-out left the UI signed in, politician had no sign-out, mask was a block-list, worker file in `dist/`, and others); all fixed and covered by tests.

## Verification (30 Dec 2026)

Every acceptance criterion was checked (9 in all): PASS 7, PASS (note) 2. Full table: `.scratch/lor-platform/verification-2026-12-30.md`.

Status stays In Review; only Sahith moves it to Done.
