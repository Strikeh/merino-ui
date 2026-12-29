import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["test/**/*.test.{ts,tsx}"],
    environment: "jsdom",
    setupFiles: ["test/setup.ts"],
    // The processors this run declared (README, Commands); the default is the gate's own.
    maxWorkers: Number(process.env.MERINO_CHECK_PROCESSORS || 4),
  },
});
