---
id: 33
title: When any call returns 401, send the user back to the sign-in screen
status: in-review
priority: P1
depends_on: [09]
ext_deps: []
owner: agent
spec_ref: 09, spec S2
---

## Goal
If the session ends while someone is working (it expires, or is ended on another device), the next call returns 401. Today the user stays on the screen with a "Signed out" banner and the full menu, as if still signed in. The screen should send them to the sign-in for their role.

Found in verification of ticket 09 (30 Dec 2026). Live test: end the session behind the app, then click Approved. The URL stayed `/pa/approved` and the page showed the banner "Signed out / Sign in to continue."

## Acceptance criteria
- [x] A 401 from any call (query or mutation) returns the user to the sign-in screen for their role, and clears all cached query data.
- [x] After signing in again, the user lands back where they were if the address is safe (same role), otherwise on their home screen.
- [x] A form being filled in (for example a New request) is not silently lost without warning; at minimum the sign-in screen says the session ended.
- [x] A 403 still shows the Not allowed message and does not sign the user out.
- [x] A failed sign-in (401 on the login calls) is not treated as an expired session.

## Test plan
Unit test in `session/guard.test.tsx` or `App.test.tsx`: sign in, make the next call return 401, expect the sign-in screen. Browser test: end the session behind the app and navigate.

## Out of scope
Idle timeout (Varun, V2). Where to put the handler is a choice for the implementer (query cache `onError` is the obvious place).

## Review summary

A 401 from any query or mutation, while a session is cached, now ends the session: the cache is cleared, the person lands on the sign-in for their role, and the sign-in says "Your session ended. Sign in again to carry on. Anything you were typing was not saved." After signing in they return to the screen they were on, but only if it is one of their own role's screens (`landingFor` in `session/guard.tsx`); anything else, including other addresses or other roles' screens, goes home. A 403 still shows Not allowed and does not sign anyone out. A failed sign-in is not treated as an expired session because no session is cached then.

How: `createQueryClient` (`App.tsx`) routes every failed query and mutation through `endSessionOn401` (`session/session.tsx`), which shares `endSession` with sign-out. `RequireRole` passes `{ from, ended }` to the sign-in pages, which show `SessionEndedNotice`. Drafts are deliberately not saved (a draft could hold a full Aadhaar number).

A fresh-context review found one real gap, now fixed: when `/auth/me` itself returned 401 while a session was cached (for example after the laptop slept), the session quietly became null with no notice and the cache kept. It now goes through `endSession` too, with a test that fails without the fix. The reviewer also noted the "wrong password" test would pass without the no-session guard; the separate "treats a 401 with no session" test covers the guard.

Live check on 30 Dec 2026 on the dev server: the case that failed in the verification (PA ends the session behind the app, then opens Approved) now lands on `/login` with the notice and no menu.

Checks run on 30 Dec 2026, from `frontend`: `npx tsc -b` clean; `npx vitest run` 24 files, 249 tests passed (238 before); `npm run lint` 0 errors; `npx playwright test` 28 passed, three full runs in a row, and the new spec 40 of 40 under parallel load; `npm run test:prototype` 2 passed; `npm run build` clean with no mock code in `dist`.

Files: `App.tsx`, `session/session.tsx`, `session/guard.tsx`, `pages/login-pa.tsx`, `pages/login-politician.tsx`, new `components/app/session-ended-notice.tsx`; tests in `App.test.tsx`, `session/guard.test.tsx`, new `e2e/session-ended.spec.ts`. Not committed yet.
