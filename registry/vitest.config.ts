import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Tests that press through an open calendar read computed styles all over it, and take well over
// Vitest's 5 seconds when other work shares the processor. An axe test that times out also fails the
// next one, because axe refuses to start while the first run is still going.
export default defineConfig({
  resolve: {
    alias: {
      "@merino-ui/core": fileURLToPath(new URL("../packages/core/src/index.ts", import.meta.url)),
    },
  },
  test: {
    include: ["**/*.test.tsx"],
    environment: "jsdom",
    setupFiles: ["./test-setup.ts"],
    testTimeout: 30_000,
    // The processors this run declared (README, Commands); the default is the gate's own.
    maxWorkers: Number(process.env.MERINO_CHECK_PROCESSORS || 4),
  },
});
