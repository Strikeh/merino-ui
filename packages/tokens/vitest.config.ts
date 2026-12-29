import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["test/**/*.test.ts"],
    testTimeout: 30_000,
    // The processors this run declared (README, Commands); the default is the gate's own.
    maxWorkers: Number(process.env.MERINO_CHECK_PROCESSORS || 4),
  },
});
