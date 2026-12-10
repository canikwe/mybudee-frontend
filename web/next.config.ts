import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The old app's lockfile sits in the repo root; keep Next.js scoped to web/.
  turbopack: {
    root: path.join(__dirname),
  },
  // The ported code reads the old app's variable name. Next.js only inlines
  // NEXT_PUBLIC_* variables by default, so pass this one through.
  env: {
    REACT_APP_BASE_URL: process.env.REACT_APP_BASE_URL ?? "",
  },
};

export default nextConfig;
