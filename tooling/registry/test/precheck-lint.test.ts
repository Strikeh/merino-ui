/**
 * Intent: the captain's ask "pnpm precheck also lints only the files the change touches". The lint step
 * gives eslint the sources of the change against its merge base with main: committed, uncommitted and
 * untracked files, never a file main added after the branch point, and never notes or data.
 */
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { lintTargets, touchedFiles } from "../src/precheck-lint.js";
import { tempDir } from "./temp.js";

const identity = ["-c", "user.name=Fixture", "-c", "user.email=fixture@example.test"];

describe("the files the lint step gives eslint", () => {
  it("keeps only TypeScript and JavaScript sources, in a stable order", () => {
    expect(
      lintTargets([
        "registry/components/button/button.tsx",
        "docs/README.md",
        "eslint.config.js",
        "apps/docs/scripts/generate.mjs",
        "tooling/registry/src/precheck-lint.ts",
        "registry/components/button/manifest.json",
        "apps/docs/public/logo.svg",
      ]),
    ).toEqual([
      "apps/docs/scripts/generate.mjs",
      "eslint.config.js",
      "registry/components/button/button.tsx",
      "tooling/registry/src/precheck-lint.ts",
    ]);
  });
});

describe("the touched files of a change, against its merge base", () => {
  it("lists the branch's commits, its uncommitted and untracked files, and not what main added after the branch point", () => {
    const dir = tempDir("precheck-lint");
    const git = (...args: string[]) =>
      execFileSync("git", [...identity, ...args], { cwd: dir, encoding: "utf8" });
    const write = (file: string, text: string) => {
      mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
      writeFileSync(path.join(dir, file), text);
    };
    git("init", "-q", "-b", "main");
    write("registry/a.tsx", "export const a = 1;\n");
    write("notes.md", "start\n");
    write("registry/b.ts", "export const b = 1;\n");
    git("add", ".");
    git("commit", "-q", "-m", "docs: start");
    const base = git("rev-parse", "HEAD").trim();

    git("switch", "-q", "-c", "feature");
    write("registry/c.ts", "export const c = 1;\n");
    git("add", ".");
    git("commit", "-q", "-m", "feat: a committed file");
    write("registry/a.tsx", "export const a = 2;\n");
    write("registry/d.tsx", "export const d = 1;\n");

    git("switch", "-q", "main");
    write("registry/main-only.ts", "export const m = 1;\n");
    git("add", "registry/main-only.ts");
    git("commit", "-q", "-m", "feat: main moves on");
    git("switch", "-q", "feature");

    const runGit = (args: string[]) => {
      const result = spawnSync("git", args, { cwd: dir, encoding: "utf8" });
      return result.status === 0 ? result.stdout : undefined;
    };
    const mergeBase = runGit(["merge-base", "HEAD", "main"])?.trim();
    expect(mergeBase).toBe(base);

    const touched = touchedFiles(runGit, mergeBase!);
    expect(touched).toEqual(["registry/a.tsx", "registry/c.ts", "registry/d.tsx"]);
    expect(lintTargets(touched!)).toEqual(["registry/a.tsx", "registry/c.ts", "registry/d.tsx"]);
  });

  it("cannot tell the touched files when git fails, so it reports nothing rather than an empty list", () => {
    expect(touchedFiles(() => undefined, "HEAD")).toBeUndefined();
  });
});
