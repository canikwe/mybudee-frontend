import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The old app's lockfile sits in the repo root; keep Next.js scoped to web/.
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
