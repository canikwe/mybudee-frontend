import path from "node:path";
import type { NextConfig } from "next";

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
