import { defineConfig } from "vitest/config";

// An export test plans, guards and writes the whole registry; that takes seconds on a loaded runner.
// A `beforeAll` hook copies and plans that same registry, so it gets the tests' limit instead of
// Vitest's 10 seconds.
export default defineConfig({
  test: {
    include: ["test/**/*.test.ts"],
    globalSetup: ["test/global-setup.ts"],
    setupFiles: ["test/setup.ts"],
    testTimeout: 60_000,
    hookTimeout: 60_000,
    // The processors this run declared (README, Commands); the default is the gate's own.
    maxWorkers: Number(process.env.MERINO_CHECK_PROCESSORS || 4),
  },
});
