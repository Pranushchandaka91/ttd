# Design direction

Written with the unslop skill. Read before changing any screen. The visual style comes from the "parchment" style reference Sahith supplied (calm warm canvas, ink text, hairline borders, one deep teal). All tokens live in `src/index.css`; change them there, not in components.

- **Product.** A private tool where a politician's PA enters darshan-letter requests and only the politician approves them.
- **Character.** Plain, exact, accountable. A register book, not a dashboard.
- **World.** Paper and ink: a parchment canvas, ink-black text, hairline rules. The letter number is set like an entry in a register.
- **Moments.** (1) The letter number in monospace on the Approved list and the approval confirmation. (2) The weekly quota drawn as slot pips on the politician's queue.
- **Signature.** Slot pips: one small square per weekly slot, ink-filled when used, hairline outline when free. The brand mark is one filled pip. Same component in the queue, the eligibility result and Settings.

## Tokens

| Role | Value | Use |
|---|---|---|
| Parchment | `#faf8f5` | page canvas |
| Soft paper | `#fdfbfa` | cards, dialogs, popovers |
| Sidebar parchment | `#f3f0ea` | sidebar, muted and secondary fills |
| Warm mist | `#d1d1cd` | every border and input outline (1px) |
| Ash | `#92918b` | placeholders and decorative icons only (fails 4.5:1, never for text people must read) |
| Graphite | `#66645f` | secondary text, descriptions, table headers. The reference's `#72706b` measured 4.27 to 4.34:1 on the sidebar and muted fills in a Lighthouse audit, so it was darkened to pass 4.5:1 |
| Ink | `#27251e` | primary text, the brand text and the filled slot pips. Filled buttons are teal, not ink |
| Deep teal | `#016a71` | the primary action: default button fill (white text, 6.4:1), default badge, active-nav marker and icon, focus ring. Not used for running text |
| Teal strong | `#01575d` | button hover, selected chip and tab text, the auth brand panel |
| Teal soft | `#e7f1f0` | selected chip or tab fill, icon tiles, the waiting-count pill, empty-state icon |
| Strong hairline | `#bdbcb6` | border on hover for inputs and outline buttons |

Status colours are a deliberate exception to "one accent": Eligible (green), Not eligible (red) and Notice (amber) are quiet tints that always come with words, so a flag is never colour alone.

## Shape and type
- Radii: ghost button 6px, filled button and inputs 12px, cards, dialogs and empty states 16px, chips, tabs and badges full. Nested radius = outer minus padding.
- Two shadows. `shadow-subtle` (`0 1px 2px rgba(0,0,0,.08)`) on cards, the active nav row and outline buttons. `shadow-raised` (a 1px contact shadow plus a soft 32px drop) on the sign-in card, dialogs and popovers only. No blurs or glows.
- Gradients: none, except on the sign-in screens, where a very faint teal wash sits behind the form and the teal panel carries a faded field of empty slot pips. Nothing else may use a gradient.
- Type: Inter Variable (free substitute for the reference's pplxSans), weights 400 and 500 only, body 14px, letter spacing 0. Hierarchy comes from size and colour, not weight. Scale (utilities in `index.css`): `text-title` 22/28 for the page h1, `text-section` 15/22 for card and category headings, `text-label` 13/18, `text-meta` 12/16, and 11px only inside badges.
- Data and numbers (letter numbers, Aadhaar, phone, dates, counts) use the `data` class: Geist Mono with tabular figures.
- 4px grid, compact density. PA content column 900px; table screens (Lists, Approved, History) use a wider 1152px column through `wide: true` on the nav item. Cards 16px padding, 32px between sections.
- Icons: lucide, 16px, 1.5 stroke (one global rule), in the text colour.
- Light theme only. The office prints, and the unused dark theme was removed.

## Components
- Primary action: teal filled button with white text (Continue, Verify, Approve, Print, Save). Secondary: outline (paper fill, hairline border, ink text, subtle shadow). Tertiary: ghost. One primary per view; Reject and Cancel are outline.
- Heights: 36px default, 40px large, 44px for auth and the Approve/Reject pair on a phone (48px there).
- Inputs: paper fill, 40px, hairline border that darkens on hover, teal border with a soft teal halo on focus, red border and halo when `aria-invalid`.
- Selected state for chips and tabs is a teal-soft fill, teal border and teal-strong text, so selection never competes with the solid teal of an action.
- Navigation: the active row is a raised paper surface with a hairline border, a 2px teal marker on its left edge and a teal icon. It is never a solid fill. The waiting count is a teal-soft pill, solid teal on the active row.
- One shell for both roles: left sidebar in groups (the politician's starts with Approvals and a count of people waiting) with the brand on a 56px header and the profile and sign-out at the foot. On a phone the same menu slides in from a menu button, rows are 44px, and content is one column. No bottom tab bar.
- Every screen starts with `PageHeader`: a 22px title, a plain-words description, and a hairline below. Approvals' description says how many people are waiting.
- Request lists: one card per category. The card header carries the category name, how many are waiting and the slot pips. Rows are divided by hairlines only, with the date and companions in mono beside small icons, status badges aligned in a fixed column, and details opening in an inset panel. Not eligible rows get a 2px red edge and a faint red tint.

## Sign-in screens
Split screen from the `lg` breakpoint: a teal-strong brand panel (brand mark, one line of purpose, the Enter, Approve, Print sequence, and a note that accounts are issued by the office) beside the form. Below `lg` it is one column with a slim brand header. The panel uses paragraphs, not headings, so the form's h1 "Sign in" is the page's only title. The PA form shows "Step 1 of 2" and "Step 2 of 2". Politician sign-in is a deliberate secondary row (key icon tile, name, one-line hint, chevron) in the card footer; the politician page links back to office sign-in. The password has a show/hide control named "Show characters" with `aria-pressed`; it is not named after the password so `getByLabel('Password')` stays unique.

## Rules that outrank the style
- Teal as the primary action colour replaces this file's earlier "ink button, teal never a fill" rule. Sahith confirmed that change when asking for the redesign.
- The global rule `react-frontend.md` says radius 4px or less. The parchment style says 16/12/6/full. Sahith's explicit request for the parchment style wins for this project; the global rule is unchanged and a one-line change is proposed to Sahith.
- Never show an unmasked Aadhaar. Eligibility is never conveyed by colour alone.
- Copy: sentence case, no exclamation marks, no trailing full stop on short labels, say what happens ("Approve", "Reject").
