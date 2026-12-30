---
id: 04
title: Frontend scaffold (Vite, React, TypeScript, Tailwind, shadcn, Router, TanStack Query, Vitest, Playwright)
status: in-review
priority: P1
depends_on: []
ext_deps: []
owner: agent
spec_ref: S2, spec.md §3
---

## Goal
Create the empty, working frontend project that every later screen ticket builds in.

## Acceptance criteria
- [ ] `frontend/` contains a Vite + React + TypeScript app with Tailwind and shadcn initialised.
- [ ] React Router and TanStack Query are installed and wired at the app root.
- [ ] Vitest with React Testing Library runs and has one passing smoke test.
- [ ] Playwright is installed and has one passing smoke test against the dev server.
- [ ] `npm run build`, `npm run lint` and `npm run test` all pass.
- [ ] A `README` states how to run, test and build.
- [ ] No secrets or real data in the repo; `.env.example` lists the API base URL only.

## Test plan
Run the three npm commands and the Playwright smoke test and show the output.

## Out of scope
Any real screen. Hosting and deploys (Varun, V1). Choosing the stack for the whole team: Sahith recommends it to the others.

## Notes
Use Context7 for current Vite, React Router, TanStack Query and shadcn setup instructions. Uses `npm` (Node 24). The repo layout (monorepo or separate repos) should be agreed with Pranush and Varun first; default is one repo with `frontend/` and `backend/`.

## Review summary
Vite 8 + React 19 + TypeScript 7 + Tailwind 4 + shadcn (base-nova) + React Router + TanStack Query + Vitest + Playwright. `npm run build`, `lint`, `test` and `test:e2e` pass. Lint shows 2 warnings from shadcn's generated button/badge files (react-refresh only-export-components), no errors. TypeScript 7 removed `baseUrl`, so the `@` alias uses relative `paths` only.

## Verification (30 Dec 2026)

Every acceptance criterion was checked (7 in all): PASS 6, PASS (note) 1. Full table: `.scratch/lor-platform/verification-2026-12-30.md`.

Status stays In Review; only Sahith moves it to Done.
