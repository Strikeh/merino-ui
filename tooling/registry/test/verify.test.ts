import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { readFailures, runSteps, summary } from "../src/verify.js";

const packageDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// Lines of a real `pnpm verify` run with a failing test planted in two packages.
const TEST_OUTPUT = [
  "@merino-ui/accounts:test:  FAIL  test/zz-break.test.ts > deliberately broken check in accounts",
  "@merino-ui/watch:test: \u001b[41m FAIL \u001b[49m test/zz-break.test.ts > deliberately broken check in watch",
  "@merino-ui/accounts#test:  ERROR  command (packages/accounts) pnpm run test exited (1)",
  " Tasks:    8 successful, 11 total",
  "Failed:    @merino-ui/accounts#test, @merino-ui/registry-tools#test, @merino-ui/watch#test",
].join("\n");

// The end of a real type check with a type error planted in the core package.
const BUILD_OUTPUT = "Failed:    @merino-ui/core#build, @merino-ui/core#typecheck\n";

describe("pnpm verify (intent: one run lists every failed step and test)", () => {
  it("names each failed package and test from turbo's and vitest's output", () => {
    expect(readFailures(TEST_OUTPUT)).toEqual({
      packages: ["@merino-ui/accounts", "@merino-ui/registry-tools", "@merino-ui/watch"],
      unbuilt: [],
      tests: [
        "@merino-ui/accounts: test/zz-break.test.ts > deliberately broken check in accounts",
        "@merino-ui/watch: test/zz-break.test.ts > deliberately broken check in watch",
      ],
    });
  });

  it("goes on past a failure and leaves out only the check of a build that failed", async () => {
    const steps = ["typecheck", "lint", "registry:build", "registry:check", "test"];
    const ran: string[] = [];
    const report = await runSteps(steps, (step) => {
      ran.push(step);
      if (step === "typecheck") return Promise.resolve({ code: 2, output: BUILD_OUTPUT });
      return Promise.resolve({ code: step === "registry:build" ? 1 : 0, output: "" });
    });
    expect(ran).toEqual(["typecheck", "lint", "registry:build", "test"]);
    expect(summary(steps, report)).toBe(
      [
        "verify failed: 2 of 5 steps.",
        "  typecheck (@merino-ui/core)",
        "    @merino-ui/core did not build, so the packages that need it were not run",
        "  registry:build",
        "  registry:check: not run, needs registry:build",
      ].join("\n"),
    );
  });

  it("runs the step after a failed one and exits with a failure", () => {
    const run = spawnSync(
      process.execPath,
      ["--import", "tsx", "src/verify-cli.ts", "no-such-step", "nor-this-one"],
      { cwd: packageDir, encoding: "utf8" },
    );
    expect(run.status).toBe(1);
    expect(run.stdout.trimEnd().split("\n").slice(-3)).toEqual([
      "verify failed: 2 of 2 steps.",
      "  no-such-step",
      "  nor-this-one",
    ]);
  });
});

// The end of a real Playwright run (list reporter, Playwright 1.66) with two failed tests in one file.
const PLAYWRIGHT_OUTPUT = [
  "  1) e2e/a.spec.ts:4:3 › suite one › breaks a check ────────────────────────────────────────────────",
  "",
  "    Error: expect(received).toBe(expected) // Object.is equality",
  "",
  "    Expected: 2",
  "    Received: 1",
  "",
  "  2) e2e/a.spec.ts:6:1 › breaks alone ──────────────────────────────────────────────────────────────",
  "",
  "  2 failed",
  "    e2e/a.spec.ts:4:3 › suite one › breaks a check ─────────────────────────────────────────────────",
  "    e2e/a.spec.ts:6:1 › breaks alone ───────────────────────────────────────────────────────────────",
  "  1 passed (1.0s)",
].join("\n");

describe("pnpm e2e (intent: one run lists every failed browser test of both suites)", () => {
  it("names each failed Playwright test from the list reporter's summary", () => {
    expect(readFailures(PLAYWRIGHT_OUTPUT).tests).toEqual([
      "e2e/a.spec.ts:4:3 › suite one › breaks a check",
      "e2e/a.spec.ts:6:1 › breaks alone",
    ]);
  });
});
