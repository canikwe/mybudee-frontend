# myBudee web (Next.js)

The Next.js rebuild of the frontend, built page by page in Phase 4 of the modernization. It lives in `web/` beside the old Create React App app until #56 moves it to the repo root.

## Run it

Needs Node 24 (`nvm use` reads `.nvmrc`).

```bash
npm install
REACT_APP_BASE_URL=http://localhost:3001/api/v1 npm run dev
```

The app keeps the old app's `REACT_APP_BASE_URL` name; `next.config.ts` passes it through to the browser.

## How it's built

- Every page renders in the browser only, as in the old app. `app/ClientRoot.tsx` loads the app shell with `next/dynamic` and `ssr: false`, so the server only sends an empty shell.
- `app/` holds the App Router pages. Each one wraps a component from `src/` in a guard from `src/routes/guards.tsx`: `RequireUser` sends logged-out visitors to `/login`, and `GuestOnly` sends logged-in users to `/`. Any path without a page yet redirects to `/`.
- `src/` holds the ported code. Files rebuilt so far are TypeScript; the dashboard's files are copied from the old app unchanged (JavaScript) until #55 rebuilds them.
- Ported page components go in `src/views/`, not `src/pages/`: Next.js treats a `src/pages/` folder as the old Pages Router.
- Semantic UI's CSS is the same CDN build as before, imported at the top of `app/globals.css`.

## Tests

Unit tests run with Vitest. Specs sit next to the code they test as `*.spec.ts`, with Jest-style globals (`describe`, `it`, `expect`, and `vi` for mocks). CI runs them in the `e2e-next` job before the build.

```bash
npm test
```

The Cypress specs live in the repo root and run against this app by changing only the base URL. With the API running and seeded from `spec/e2e/seed.rb` in mybudee-backend:

```bash
cd web && npm run build && npx next start --port 3100
```

```bash
CYPRESS_BASE_URL=http://localhost:3100 CYPRESS_SEED_COMMAND="..." npx cypress run --spec cypress/e2e/login.cy.ts
```

CI runs the same thing in the `e2e-next` job.
