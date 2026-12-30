---
id: 10
title: PA search by Aadhaar, phone or name, with masked results
status: in-review
priority: P1
depends_on: [05, 06]
ext_deps: [P2 (list endpoints), V4 (searchable masked Aadhaar)]
owner: agent
spec_ref: S3, spec §3
---

## Goal
The PA can find a person on the lists by typing an Aadhaar number, a phone number or a name, and see who matches, with Aadhaar always masked.

## Acceptance criteria
- [ ] One search box accepts Aadhaar, phone or name, with a clear hint of which it detected.
- [ ] Results show name, category list, role or relation, phone and masked Aadhaar.
- [ ] A typed full Aadhaar number is sent to the server in the request body (never in a URL or query string) and is not shown again, not even in the input after submit.
- [ ] An empty result offers "Enter as a new person" and carries the typed value into the request form.
- [ ] Loading, empty and error states are shown.
- [ ] Each search is recorded by the server (audit); the frontend sends nothing extra.

## Test plan
Component tests for each input type. Playwright on mocks. A test asserts that no full Aadhaar string appears in the DOM or in any request URL.

## Out of scope
Search matching logic, indexing, encryption (Pranush and Varun).

## Notes
Build against the mock until P2 and V4 exist.

## Review summary
Search by Aadhaar, phone or name with the detected type shown. A typed Aadhaar goes in the POST body, never a URL, and the box is cleared after sending. Empty result offers Enter as a new person, carried in memory only. Tests include no full Aadhaar in the DOM, URLs or storage.

## Verification (30 Dec 2026)

Every acceptance criterion was checked (6 in all): PASS 5, PASS (mock only) 1. Full table: `.scratch/lor-platform/verification-2026-12-30.md`.

Status stays In Review; only Sahith moves it to Done.
