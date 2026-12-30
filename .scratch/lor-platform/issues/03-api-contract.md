---
id: 03
title: API contract draft (OpenAPI and shared error shape), agreed with Pranush
status: in-review
priority: P1
depends_on: []
ext_deps: [P1 (Pranush agrees the shapes)]
owner: agent, then agreed with Pranush
spec_ref: S2, spec.md §6
---

## Goal
Write down, in one place, the exact request and response shapes the screens need, so Pranush and Varun build the server and Sahith builds the screens against the same thing. This is the "agreed request and response formats" Pranush hands to Sahith in the work split.

## Acceptance criteria
- [ ] An OpenAPI file (`contract/openapi.yaml`) covers every endpoint listed in `spec.md` §6.
- [ ] One success envelope and one error envelope are defined, and every endpoint uses them.
- [ ] Error codes include at least `UNAUTHENTICATED`, `FORBIDDEN`, `VALIDATION_ERROR`, `QUOTA_EXHAUSTED`, `ALREADY_DECIDED`, `NOT_FOUND`.
- [ ] Aadhaar appears only in masked form (`XXXX-XXXX-1234`) in every response schema; full Aadhaar appears only in request bodies where a person is typed in.
- [ ] Each endpoint states which role may call it, matching spec roles.
- [ ] The eligibility result schema carries a flag, a machine-readable reason code and a human-readable reason, plus quota left as a separate field (default for Q1).
- [ ] Pranush has read it and agreed in writing, or his changes are merged.

## Test plan
Validate the file with an OpenAPI linter. Walk each screen in `spec.md` §5 and check an endpoint exists for what it shows and does.

## Out of scope
Implementing any endpoint. Authentication flow details (Varun adds the login endpoints to this file).

## Notes
Roles on each endpoint here become the test list for ticket 26.

## Review summary
`contract/openapi.yaml` (OpenAPI 3.0.3) covers every endpoint in spec.md §6 with `x-roles` per operation, a session-cookie security scheme, one success and one error envelope, the error code list, masked-only Aadhaar in responses, and quota as a separate field on the eligibility result. `redocly lint` reports it valid (47 style warnings, mostly missing `operationId`). `npm run gen:api` generates `frontend/src/api/schema.d.ts` (1909 lines). **Still needed: Pranush reads it and agrees in writing (last acceptance criterion).** Varun should add his login details (rate limits, passkey payload shapes, idle timeout) to the auth section.

## Verification (30 Dec 2026)

Every acceptance criterion was checked (7 in all): PASS 6, CAN'T VERIFY 1. Full table: `.scratch/lor-platform/verification-2026-12-30.md`.

Not fully met:
- Criterion 7 (CAN'T VERIFY): Pranush's written agreement is not on file. Open item: tell him about the PersonUpdate change.

Status stays In Review; only Sahith moves it to Done.
