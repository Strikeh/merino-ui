import { stripVTControlCharacters } from "node:util";

/** A step left out when a step it names here failed. Every other step runs whatever failed. */
export const NEEDS: Record<string, string> = { "registry:check": "registry:build" };

export interface StepRun {
  code: number;
  /** The step's standard output and error, to read failed packages and tests from. */
  output: string;
}

export interface Failure {
  step: string;
  packages: string[];
  /** Packages whose build failed: turbo ran nothing that builds on them. */
  unbuilt: string[];
  tests: string[];
}

export interface Report {
  failed: Failure[];
  skipped: { step: string; needs: string }[];
}

// Turbo ends a failed run with "Failed:    <package>#<task>, ...", and prefixes a task's own lines
// with "<package>:<task>: " except where it groups them instead, as on GitHub Actions.
const TURBO_FAILED = /^\s*Failed:\s+(\S+#\S+(?:,\s*\S+#\S+)*)\s*$/;
// Vitest repeats each failed test, and each file that did not load, as " FAIL  <file> > <name>".
const VITEST_FAILED = /^(?:(\S+):test: )?\s*FAIL {2}(.+?)\s*$/;
// Playwright's list reporter ends a failed run with each failed test's location and title, indented
// four spaces and followed by a rule of box characters: "e2e/a.spec.ts:4:3 › suite › title ───".
const PLAYWRIGHT_FAILED =
  /^ {4}((?:\[[^\]]+\] › )?\S+\.(?:spec|test)\.[cm]?[jt]sx?:\d+:\d+ › .+?)\s*─*\s*$/;

export function readFailures(output: string): Omit<Failure, "step"> {
  const packages = new Set<string>();
  const unbuilt = new Set<string>();
  const tests = new Set<string>();
  for (const line of stripVTControlCharacters(output).split(/\r?\n/)) {
    for (const task of TURBO_FAILED.exec(line)?.[1]?.split(/,\s*/) ?? []) {
      const [name, kind] = task.split("#") as [string, string];
      packages.add(name);
      if (kind === "build") unbuilt.add(name);
    }
    const test = VITEST_FAILED.exec(line);
    if (test) tests.add(test[1] ? `${test[1]}: ${test[2]}` : (test[2] as string));
    const playwright = PLAYWRIGHT_FAILED.exec(line);
    if (playwright) tests.add(playwright[1] as string);
  }
  return {
    packages: [...packages].sort(),
    unbuilt: [...unbuilt].sort(),
    tests: [...tests].sort(),
  };
}

export async function runSteps(
  steps: string[],
  run: (step: string) => Promise<StepRun>,
): Promise<Report> {
  const report: Report = { failed: [], skipped: [] };
  for (const step of steps) {
    const needs = NEEDS[step];
    if (needs !== undefined && report.failed.some((f) => f.step === needs)) {
      report.skipped.push({ step, needs });
      continue;
    }
    const { code, output } = await run(step);
    if (code !== 0) report.failed.push({ step, ...readFailures(output) });
  }
  return report;
}

export function summary(steps: string[], { failed, skipped }: Report): string {
  if (failed.length === 0) return `verify passed: all ${steps.length} steps.`;
  const lines = [`verify failed: ${failed.length} of ${steps.length} steps.`];
  for (const { step, packages, unbuilt, tests } of failed) {
    lines.push(`  ${step}${packages.length > 0 ? ` (${packages.join(", ")})` : ""}`);
    for (const name of unbuilt)
      lines.push(`    ${name} did not build, so the packages that need it were not run`);
    for (const test of tests) lines.push(`    ${test}`);
  }
  for (const { step, needs } of skipped) lines.push(`  ${step}: not run, needs ${needs}`);
  return lines.join("\n");
}
