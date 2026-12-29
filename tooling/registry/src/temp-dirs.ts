import { mkdtempSync, readdirSync, rmSync, statSync } from "node:fs";
import os from "node:os";
import path from "node:path";

const PREFIX = "merino-ui-tmp-";
const OWNED = new RegExp(`^${PREFIX}(\\d+)-[a-z-]+-[A-Za-z0-9]{6}$`);

// The process check alone would delete a live run's folders when a sandbox shares the temp folder but
// numbers its processes apart. The longest test file on a loaded machine ran for ten minutes.
const ABANDONED_AFTER_MS = 30 * 60_000;

/**
 * A new folder in the system temp folder, for its maker to remove. The name carries the maker's
 * process id, so that `sweepTempDirs` can tell a folder whose maker was killed from one in use.
 */
export function makeTempDir(label: string): string {
  return mkdtempSync(path.join(os.tmpdir(), `${PREFIX}${process.pid}-${label}-`));
}

/** Removes the folders of `makeTempDir` whose maker ended without removing them. */
export function sweepTempDirs(root: string = os.tmpdir()): void {
  for (const name of readdirSync(root)) {
    const pid = OWNED.exec(name)?.[1];
    if (pid === undefined || isRunning(Number(pid))) continue;
    const dir = path.join(root, name);
    try {
      if (Date.now() - statSync(dir).mtimeMs < ABANDONED_AFTER_MS) continue;
      rmSync(dir, { recursive: true, force: true });
    } catch {
      // Another run is sweeping the same folder, or another user owns it. Neither is this run's
      // failure, and whatever is left is there for the next sweep.
    }
  }
}

function isRunning(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    // EPERM: it runs, as another user.
    return (error as NodeJS.ErrnoException).code !== "ESRCH";
  }
}
