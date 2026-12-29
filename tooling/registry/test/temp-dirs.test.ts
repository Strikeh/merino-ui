import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, utimesSync, writeFileSync } from "node:fs";
import path from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { sweepTempDirs } from "../src/temp-dirs.js";
import { tempDir } from "./temp.js";

const ended = spawnSync(process.execPath, ["--version"]).pid;
const MINUTE = 60_000;

let root: string;
beforeEach(() => {
  root = tempDir("sweep");
});

/** A folder with a file in it, last touched so many minutes ago. */
function folder(name: string, minutesOld: number): string {
  const dir = path.join(root, name);
  mkdirSync(dir);
  writeFileSync(path.join(dir, "file.txt"), "x");
  const at = new Date(Date.now() - minutesOld * MINUTE);
  utimesSync(dir, at, at);
  return dir;
}

describe("sweeping temp folders (intent: a killed run's folders go, everything else stays)", () => {
  it("removes an old folder whose maker has ended, with what is in it", () => {
    const repo = folder(`merino-ui-tmp-${ended}-repo-aB3xY9`, 31);
    const linked = folder(`merino-ui-tmp-${ended}-linked-parent-Zz01Qq`, 600);
    sweepTempDirs(root);
    expect(existsSync(repo)).toBe(false);
    expect(existsSync(linked)).toBe(false);
  });

  it("keeps a folder whose maker still runs, however old", () => {
    const mine = folder(`merino-ui-tmp-${process.pid}-repo-aB3xY9`, 600);
    sweepTempDirs(root);
    expect(existsSync(mine)).toBe(true);
  });

  it("keeps a recent folder, whose maker may be numbered in another sandbox", () => {
    const recent = folder(`merino-ui-tmp-${ended}-repo-aB3xY9`, 29);
    sweepTempDirs(root);
    expect(existsSync(recent)).toBe(true);
  });

  it("keeps old folders that a person or another program named", () => {
    const names = ["merino-ui-repo-backup", "merino-ui-install-test", `merino-ui-tmp-${ended}`];
    const kept = names.map((name) => folder(name, 600));
    sweepTempDirs(root);
    expect(kept.map((dir) => existsSync(dir))).toEqual([true, true, true]);
  });

  it("recognises the folders makeTempDir makes", () => {
    const script = `import(${JSON.stringify(new URL("../src/temp-dirs.ts", import.meta.url).href)}).then((m) => process.stdout.write(m.makeTempDir("linked-parent")))`;
    const made = spawnSync(process.execPath, ["--import", "tsx", "--eval", script], {
      encoding: "utf8",
      env: { ...process.env, TMPDIR: root },
      cwd: path.join(import.meta.dirname, ".."),
    }).stdout;
    expect(path.dirname(made)).toBe(root);
    const old = new Date(Date.now() - 31 * MINUTE);
    utimesSync(made, old, old);
    sweepTempDirs(root);
    expect(existsSync(made)).toBe(false);
  });
});
