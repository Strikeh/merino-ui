import { defineConfig } from "@playwright/test";
import { serverPort } from "./e2e/server-port";

const port = await serverPort("MERINO_PLAYGROUND_E2E_PORT");
const url = `http://127.0.0.1:${port}`;

/** Serves the built playground, so baselines come from the same bundle a person would run. */
export default defineConfig({
  testDir: "./e2e",
  outputDir: "./e2e/__results__",
  snapshotPathTemplate: "{testDir}/__snapshots__/{arg}{ext}",
  fullyParallel: true,
  // The processors this run declared (README, Commands); the default is the gate's own.
  workers: Number(process.env.MERINO_CHECK_PROCESSORS || 4),
  forbidOnly: true,
  retries: 0,
  reporter: [["list"]],
  expect: {
    toHaveScreenshot: {
      // Playwright's own colour threshold, 0.2, ignores a shift of 52 grey levels out of 255 on any
      // number of pixels. 0.01 ignores 2, room for the rounding of another processor.
      threshold: 0.01,
      // One allowance has to fit every picture, and a small label or mark is only a few dozen pixels.
      maxDiffPixels: 0,
      animations: "disabled",
    },
  },
  use: {
    baseURL: url,
    colorScheme: "light",
    // Chromium redraws only the changed part of a tile, and the seam lands a few levels off, not
    // always in the same place. Redrawing whole tiles gives the same picture on every run.
    launchOptions: { args: ["--disable-partial-raster"] },
  },
  webServer: {
    command: `pnpm exec vite build && pnpm exec vite preview --host 127.0.0.1 --port ${port} --strictPort`,
    url,
    // A server already answering here was not started by this run, so it may hold another checkout's
    // build or an older one, and it can stop mid-run; fail instead of testing it.
    reuseExistingServer: false,
    timeout: 180_000,
  },
});
