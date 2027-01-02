/**
 * `pnpm precheck`'s lint step: eslint on the TypeScript and JavaScript files the change touches, against
 * its merge base with main, with the uncommitted and untracked files included. Without a merge base, or
 * without git, it lints the whole repository, since the touched files cannot be told. The full lint and
 * the gate's scoped checks still lint everything they can affect.
 */
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

/** Lint sees only what eslint reads: the TypeScript and JavaScript sources, not notes or data. */
const LINTED = /\.(?:[cm]?[jt]sx?)$/;

/** The files of a git list output, with the separators of `-z` output split out. */
const paths = (output: string): string[] => output.split("\0").filter(Boolean);

/**
 * The files the change touches: the ones that differ from `base` in the working tree (committed, staged
 * and unstaged alike) and the untracked ones git does not ignore. Undefined when git cannot list them.
 */
export function touchedFiles(
  git: (args: string[]) => string | undefined,
  base: string,
): string[] | undefined {
  const differing = git(["diff", "--name-only", "--diff-filter=ACMR", "-z", base]);
  const untracked = git(["ls-files", "--others", "--exclude-standard", "-z"]);
  if (differing === undefined || untracked === undefined) return undefined;
  return [...new Set([...paths(differing), ...paths(untracked)])].sort();
}

/** The files eslint is given: touched sources only, in a stable order. */
export function lintTargets(files: readonly string[]): string[] {
  return files.filter((file) => LINTED.test(file)).sort();
}

function git(args: string[]): string | undefined {
  const result = spawnSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 1 << 26 });
  return result.status === 0 ? result.stdout : undefined;
}

function main(): number {
  const base = git(["merge-base", "HEAD", "main"])?.trim();
  const touched = base ? touchedFiles(git, base) : undefined;
  if (touched === undefined) {
    console.log(
      "precheck lint: the touched files cannot be listed, so the whole repository is linted",
    );
    return eslint(["."]);
  }
  const targets = lintTargets(touched);
  if (targets.length === 0) {
    console.log("precheck lint: no touched TypeScript or JavaScript file to lint");
    return 0;
  }
  console.log(`precheck lint: ${targets.length} touched file(s) against ${base}`);
  return eslint(targets);
}

function eslint(targets: string[]): number {
  // Windows starts pnpm.cmd only through a shell, as verify-cli does.
  const result = spawnSync("pnpm", ["exec", "eslint", "--no-warn-ignored", ...targets], {
    cwd: root,
    stdio: "inherit",
    shell: process.platform === "win32",
  });
  return result.status ?? 1;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url)
  process.exitCode = main();
