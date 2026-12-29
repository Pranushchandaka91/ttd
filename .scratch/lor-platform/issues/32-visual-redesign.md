---
id: 32
title: Visual redesign (login, shell, approvals, shared components)
status: done
priority: P2
depends_on: [08, 06, 15]
owner: agent
spec_ref: design only, no spec change
---

## Goal
Make Darshan Letters look like a finished commercial SaaS product. The login gets the biggest change (split screen with a teal brand panel), then the sidebar and shell, then the Approvals queue and its request rows, then the shared components so every screen belongs to the same system. Teal becomes the primary action colour everywhere (Sahith confirmed this; it overrides the old DESIGN.md rule).

## Acceptance criteria
- [ ] Login (PA password, PA code step, politician passkey) uses the split-screen layout on desktop and one column on a phone, with no horizontal scroll at 360px.
- [ ] The login has icons on the inputs, a show/hide control for the password that is not named "password", clear error and invalid states, and the Politician sign-in as a deliberate secondary option.
- [ ] The default Button is teal; focus rings, inputs, badges, cards, dialogs, tables and empty/error states share one set of tokens.
- [ ] Sidebar active row is a raised surface with a teal marker (no solid teal fill); the profile footer is tidier; the waiting count still shows.
- [ ] Approvals has a page title and a count, each category is a card with its quota in the header, rows show date and companions with icons, and the badges line up.
- [ ] No change to business logic, API calls, routes or authentication. No existing test is edited or weakened.
- [ ] `npm run lint`, `npm run build`, `npm test` and `npm run test:e2e` pass. Screenshots at 1440, 768 and 360 reviewed.
- [ ] DESIGN.md updated to match.

## Test plan
Existing component and Playwright tests stay green unchanged. New small tests for the password toggle, the auth layout and the queue header count. Lighthouse accessibility on login and Approvals.

## Out of scope
API, mocks, routes, session, business rules, dark theme, new dependencies, the unbuilt History and Priority screens.

## Review summary
Login is a split screen (teal brand panel with a faint slot-pip field, form on the right; one column below `lg`). Default Button is teal app-wide, sidebar active row is a raised paper surface with a teal marker, Approvals has a page header and one card per category, and the shared primitives (inputs, badges, cards, dialogs, tables, alerts, chips, tabs) use one token set. Presentation only: no handler, API call, route or auth change.

Independent review found no contract breach, then four real issues, all fixed: focus ring on teal buttons was nearly invisible (now a 2px ring with an offset), the new "Office staff sign-in" link had the same problem, placeholder colour had dropped to about 3:1 (restored), and the Approvals summary counted empty categories (now counts only categories with someone waiting, with a test). Also fixed the waiting-count screen-reader text and a stale ink-button line in DESIGN.md.

Checks run: `tsc -b` clean; lint shows only older warnings; `npm test` 238 passed (24 files; this ticket added 11 tests, the rest of the growth is from other sessions' tickets); `npm run build` ok; `npm run test:e2e` 24 passed (44px rows and no side scroll at 360px); 0 contrast failures on 188 text elements (measured in the browser, Lighthouse could not launch because another Chrome held its profile). Screenshots reviewed at 1440, 768 and 360.

Not done: sticky action row on New request. Noted but not changed: the failed-sign-in banner is titled "Signed out" (existing ErrorBanner wording for the UNAUTHENTICATED code, app-wide).
