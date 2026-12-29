# LOR platform frontend

React + Vite + TypeScript + Tailwind + shadcn. FastAPI is the only server and enforces every rule; this app only reflects what the server allows.

## Commands
- `npm run dev` start the dev server (http://localhost:5173)
- `npm run build` type-check and build
- `npm run lint` lint
- `npm run test` unit tests (Vitest)
- `npm run test:e2e` browser tests (Playwright, runs the dev server with mocks on)
- `npm run build:prototype` builds the click-through prototype (fake data, a "Prototype, fake data" strip on every screen) into `dist-prototype`
- `npm run test:prototype` builds the prototype and walks both flows and every screen against that build
- `npm run lint:contract` validates `../contract/openapi.yaml`; `npm run gen:api` regenerates `src/api/schema.d.ts` from it

## Mock mode
Set `VITE_USE_MOCKS=true` to serve the API from MSW with fake people. It is never active in a normal build (`npm run build`), which is checked to contain no fake API. The one exception is the separate prototype build above: it has its own output folder and is for showing the client. Never deploy `dist-prototype` as the real app. Copy `.env.example` to `.env` for local settings.

## Screens
PA: New request, Search, Lists, Approved, History, Priority list. Politician: Approvals, plus the PA screens, Lists (manage), Settings, Audit log, History (can cancel a letter), Priority list (can remove an entry). Tickets and the board are in `../.scratch/`.

## Rules
Fake people only. No real Aadhaar number or signature on a laptop, in a chat or in this repo.
