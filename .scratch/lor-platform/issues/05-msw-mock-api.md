---
id: 05
title: MSW mock API with fake people and a fake approval, following the contract
status: in-review
priority: P1
depends_on: [03, 04]
ext_deps: []
owner: agent
spec_ref: S2, spec.md §4 rule 7
---

## Goal
Let every screen be built and demonstrated before the real server exists, using a mock that behaves like the contract, including a fake approval that uses a quota slot and returns a fake letter number.

## Acceptance criteria
- [ ] MSW handlers exist for every endpoint in the contract, in both the browser and the test environment.
- [ ] Fake seed data includes a Party list, a Friends & Family list, requests in every status, and a priority list. All names and numbers are obviously fake, and Aadhaar is always masked.
- [ ] The fake eligibility check returns every reason the spec names: not on party list, already received a letter on a date, New Friends & Family, quota left or not.
- [ ] The fake approve endpoint reduces the quota counter, and a second approval for the last slot returns `QUOTA_EXHAUSTED`.
- [ ] The mock can be switched on and off with an environment variable, and is never active in a production build.
- [ ] Mock responses are validated against the contract schemas in a test.

## Test plan
Vitest tests call each mock handler and validate the response against the OpenAPI schema. Run the app with mocks on and confirm requests are served.

## Out of scope
Business rules beyond what the screens need to show. Real persistence.

## Notes
Label the mocks clearly as mocked, as required by the global instructions.

## Review summary
Typed client (`src/api/`, types generated from the contract) and an MSW 3 mock (`src/mocks/`, labelled MOCKED) covering every endpoint. Fake seed data has requests in every status, a carried-over entry, one needing a new date, and a pending party suggestion. Fake approval uses a slot, returns a `MOCK-0001` style number (the real format waits on client question 8), and returns `QUOTA_EXHAUSTED` for the second approval of the last slot. Mock-only controls: `POST /api/__mock/week-end` (simulated week reset) and `/__mock/reset`.
Checks run: `npm run test` 37 passed (16 contract-conformance cases validated against `openapi.yaml` with ajv, a negative test proving the validator rejects drift, eligibility reasons, quota, idempotency, cancel, week end, login lock-out, PDF escaping); `npm run build` clean; `npm run lint` 0 errors, 2 warnings in shadcn-generated files. Production bundle contains no mock code (grep of `dist/` for the mock markers returned 0).
Bugs found and fixed while testing: PDF text escaping lost its backslashes (parentheses in a name would corrupt the sample PDF); seed timestamps depended on the weekday (a flaky test on Mondays), now anchored to the start of the mock week.
Decision for you: removing an entry from the priority list currently only drops its priority and leaves the request in the normal queue (default X11, not yet in the client sheet).

## Verification (30 Dec 2026)

Every acceptance criterion was checked (6 in all): PASS 5, PARTIAL 1. Full table: `.scratch/lor-platform/verification-2026-12-30.md`.

Not fully met:
- Criterion 2 (PARTIAL): Seed has Party and Friends & Family lists, pending, rejected and carried-over requests (priority list). It has no approved, issued or cancelled requests (letters: []). They only exist after someone approves, prints or cancels. Ticket 36.

New Backlog ticket: 36.

Status stays In Review; only Sahith moves it to Done.
