---
id: 35
title: Fix the "expected a native button" console error on Not allowed and the zero-quota card
status: backlog
priority: P3
depends_on: [09, 16]
ext_deps: []
owner: agent
spec_ref: 09, 16
---

## Goal
`<Button render={<Link />}>` renders an anchor, but the button component assumes a native `<button>`. The browser console shows "Base UI: A component that acts as a button expected a native button because the nativeButton prop is true" and the link loses its button semantics. Seen on `src/pages/not-allowed.tsx:17` and `src/pages/politician/queue/request-card.tsx:26` ("Change the quota in Settings"). Found in verification (30 Dec 2026).

## Acceptance criteria
- [ ] Opening the Not allowed page produces no console errors.
- [ ] The zero-quota card in the politician queue produces no console errors.
- [ ] Both are still real links that look and behave as before (keyboard, 44 px height).
- [ ] A search of `src` shows no other `render={<Link` use without the matching fix.

## Test plan
A component test that fails if console.error is called while rendering each; check by eye in the browser.

## Out of scope
Restyling.
