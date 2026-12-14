import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

// Unit tests for the app's logic and components: `npm test`, and CI on every
// PR. Specs sit next to the code they test as *.spec.ts(x). Globals (describe,
// it, expect) are on, so the old app's Jest specs moved over with few changes
// (#56). Logic specs run in Node; a component spec opts into a browser-like
// DOM with a `// @vitest-environment jsdom` comment at its top.
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { "@": import.meta.dirname },
  },
  test: {
    include: ["src/**/*.spec.{ts,tsx}"],
    environment: "node",
    globals: true,
    setupFiles: ["src/test/setup.ts"],
  },
});
