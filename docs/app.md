# How the app is built

myBudee's frontend is a Next.js app (App Router), rebuilt page by page from the 2019 Create React App app in Phase 4 of the modernization and moved to the repo root in #56.

## Run it

Needs Node 24 (`nvm use` reads `.nvmrc`) and the API from [mybudee-backend](https://github.com/canikwe/mybudee-backend), which runs on port 3000. `npm run dev` starts the app on port 3001.

```bash
npm install
REACT_APP_BASE_URL=http://localhost:3000/api/v1 npm run dev
```

The app keeps the old app's `REACT_APP_*` variable names; `next.config.ts` passes them through to the browser.

## Structure

- Every page renders in the browser only, as in the old app. `app/ClientRoot.tsx` loads the app shell with `next/dynamic` and `ssr: false`, so the server only sends an empty shell.
- `app/` holds the App Router pages. Each one wraps a component from `src/` in a guard from `src/routes/guards.tsx`: `RequireUser` sends logged-out visitors to `/login`, and `GuestOnly` sends logged-in users to `/`. Any other path redirects to `/`.
- `src/` holds the components, Redux store and helpers, all TypeScript.
- Page components go in `src/views/`, not `src/pages/`: Next.js treats a `src/pages/` folder as the old Pages Router.
- Semantic UI's CSS is the same CDN build as before, imported at the top of `app/globals.css`.

## Tests

Unit tests run with Vitest. Specs sit next to the code they test as `*.spec.ts(x)`, with Jest-style globals (`describe`, `it`, `expect`, and `vi` for mocks). A component spec starts with `// @vitest-environment jsdom`. CI runs them in the "Type-check, test and build" job.

```bash
npm test
```

The Cypress specs are in `cypress/`. Like CI, run them against the backend's published API image, which serves the API on port 3001 with fixed test data ([its contract](https://github.com/canikwe/mybudee-backend/blob/staging/docs/e2e-image.md)). It needs the backend's master key in `RAILS_MASTER_KEY`, and `DOCKER_DEFAULT_PLATFORM=linux/amd64` on Apple silicon:

```bash
docker run -d --name api -p 3001:3001 -e RAILS_MASTER_KEY ghcr.io/canikwe/mybudee-api:staging
```

Then build the app and start it on port 3000, Cypress's base URL:

```bash
REACT_APP_BASE_URL=http://localhost:3001/api/v1 npm run build && npx next start --port 3000
```

```bash
CYPRESS_SEED_COMMAND="docker exec api bin/e2e-seed" npm run cy:run
```

CI runs the same steps in the "Cypress end-to-end" job.
