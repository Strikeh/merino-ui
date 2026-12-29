import { rmSync } from "node:fs";
import { afterAll } from "vitest";
import { makeTempDir } from "../src/temp-dirs.js";

const made: string[] = [];

/** A new folder in the system temp folder, removed once the test file that made it finishes. */
export function tempDir(label: string): string {
  const dir = makeTempDir(label);
  made.push(dir);
  return dir;
}

// After the file, not after each test: a file's `beforeAll` copy of the repository serves every test
// in it. Each test file loads this module afresh, so the hook lands on the file that imported it.
afterAll(() => {
  for (const dir of made.splice(0)) rmSync(dir, { recursive: true, force: true });
});
