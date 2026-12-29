---
id: 24
title: Wire the PA screens to real endpoints on staging
status: blocked
priority: P1
depends_on: [10, 11, 12, 13, 14]
ext_deps: [P2, P4 (week 2 endpoints), V2, V3, V4, V6]
owner: agent
spec_ref: S3, S4
---

## Goal
Replace the mocks on the PA screens with the real server and prove a request can be entered on staging without help.

## Acceptance criteria
- [ ] The app on staging talks to the real API; mocks are off in the staging and production builds.
- [ ] A request can be entered end to end on staging by someone who did not build it: login, search, form, eligibility result with reason, submit.
- [ ] Every reason in the spec appears on the right test request.
- [ ] The Approved list shows a real approved letter and the Print button opens a real server PDF.
- [ ] Any mismatch between the mock and the real server is fixed in the contract and the mock, not worked around in a screen.
- [ ] The Playwright suite for the PA flow runs against staging with fake people.

## Test plan
Playwright against staging. Report each failure with the endpoint, the request and the response.

## Out of scope
Politician screens (ticket 25). Fixing server bugs; raise them with Pranush or Varun as tickets.

## Notes
This is the "done when" for S3.

## Blocked

Blocked on the backend. This ticket points the PA screens at the real staging server, and that server does not exist yet: it needs Pranush's week 2 endpoints (P2, P4) and Varun's staging deployment (V2, V3, V4, V6). Until then the screens run on the mock API and pass their contract test. To unblock: Varun gives the staging URL, then set VITE_API_URL and VITE_USE_MOCKS=false and run the same Playwright flows against it. Nothing here can be done without a real server, and faking it would defeat the ticket.
