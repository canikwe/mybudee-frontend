import path from "node:path";
import type { NextConfig } from "next";

// The deploy job passes each GitHub Environment value twice: as itself and as
// EXPECTED_<name>. `netlify deploy --build` lets a variable set in Netlify's
// site settings replace the job's own, which once fixed a dead API address into
// staging without any error. Stop the build if that happens again.
for (const name of ["REACT_APP_BASE_URL", "REACT_APP_ENV"]) {
  const expected = process.env[`EXPECTED_${name}`];
  if (expected !== undefined && process.env[name] !== expected) {
    throw new Error(
      `${name} differs from the GitHub Environment's value. Remove it from the Netlify site's environment variables.`,
    );
  }
}

const nextConfig: NextConfig = {
  // Pin the project root, so a lockfile in a parent folder (such as a
  // checkout that holds this one as a git worktree) isn't taken for it.
  turbopack: {
    root: path.join(__dirname),
  },
  // The ported code reads the old app's variable names. Next.js only inlines
  // NEXT_PUBLIC_* variables by default, so pass these through. The deploy job
  // sets COMMIT_REF; the old app mapped it in .env.production.
  env: {
    REACT_APP_BASE_URL: process.env.REACT_APP_BASE_URL ?? "",
    REACT_APP_ENV: process.env.REACT_APP_ENV ?? "",
    REACT_APP_COMMIT_REF: process.env.REACT_APP_COMMIT_REF ?? process.env.COMMIT_REF ?? "",
  },
};

export default nextConfig;
