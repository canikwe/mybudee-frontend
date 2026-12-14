import { defineConfig } from "vitest/config";

// Unit tests for the app's logic: `npm test`, and CI on every PR. Specs sit
// next to the code they test as *.spec.ts(x). Globals (describe, it, expect)
// are on, so the old app's Jest specs move over with few changes (#56).
export default defineConfig({
  test: {
    include: ["src/**/*.spec.{ts,tsx}"],
    environment: "node",
    globals: true,
  },
});
