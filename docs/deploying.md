# Deploying the site

The site is hosted on Netlify, as one site with two addresses:

| Address                         | Environment | Built from | Talks to           |
| ------------------------------- | ----------- | ---------- | ------------------ |
| `staging--my-budee.netlify.app` | staging     | `staging`  | the staging API    |
| `my-budee.netlify.app`          | production  | `main`     | the production API |

To see what an address is running, open `/status` on it. It shows the environment, the commit and whether the API is up.

## How a commit reaches a site

1. A PR is merged into `staging`, or a release is merged into `main`.
2. The CI workflow (`.github/workflows/ci.yml`) runs the unit tests, type-checks, lint, the formatting check, the build and Cypress on that commit.
3. If they all pass, the **Deploy** job builds and publishes the site with the Netlify CLI (`netlify deploy --build`), using that environment's settings: `staging` under the `staging` alias, `main` to production.

The site is a Next.js app. The CLI builds it with Netlify's Next.js runtime, which Netlify adds on its own when it finds a Next.js app; `netlify.toml` gives the build command and folder. The runtime serves the pages, and serves friend pages (`/friends/<id>`) from a Netlify Function.

If any check fails, the deploy job doesn't run and both sites keep their current deploy.

Netlify's own builds are stopped (in Netlify: **Project configuration → Developer settings → Continuous deployment → Build settings**, **Build status** set to **Stopped builds**). That also stops Deploy Previews and branch deploys, so this job is the only way a commit reaches either site. Deploys never cancel each other: a second push waits for the running deploy to finish.

## Settings and secrets

Each site's settings live in a GitHub Environment (`staging` or `production`) on this repo. Only the `staging` branch can deploy to `staging`, and only `main` to `production`.

| Name                 | Kind     | Where it's set | Used for                                |
| -------------------- | -------- | -------------- | --------------------------------------- |
| `REACT_APP_BASE_URL` | variable | Terraform      | The API address, fixed into the build   |
| `REACT_APP_ENV`      | variable | Terraform      | The environment name shown on `/status` |
| `NETLIFY_SITE_ID`    | variable | Terraform      | The Netlify site to publish to          |
| `NETLIFY_AUTH_TOKEN` | secret   | by hand        | The deploy job's Netlify token          |

The Environments and their variables are defined with Terraform in the `terraform/` folder of [canikwe/github-config](https://github.com/canikwe/github-config). The token is never stored there, so it stays out of the Terraform state. Set it with:

```bash
gh secret set NETLIFY_AUTH_TOKEN --env staging --repo canikwe/mybudee-frontend
```

The API address is fixed into the site when it's built. After changing `REACT_APP_BASE_URL`, the site keeps calling the old address until its next deploy.

Keep these variables out of the Netlify site's own environment variables (**Project configuration → Environment variables**). During `netlify deploy --build` a value set there replaces the GitHub Environment's, and staging builds in Netlify's "production" context, so it gets production-scoped values too. The deploy job stops the build if `REACT_APP_BASE_URL` or `REACT_APP_ENV` doesn't match the GitHub Environment.

## Rolling back

- **Production:** in Netlify, open the site's deploys, pick an earlier production deploy and choose **Publish deploy**.
- **Staging:** in GitHub Actions, open the CI run for the commit to return to and re-run its **Deploy** job. It rebuilds and publishes that commit.
