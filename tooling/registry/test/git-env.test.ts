import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { isolateGit } from "./git-env.js";
import { tempDir } from "./temp.js";

const ADDRESS = "https://github.com/example-org/merino-ui.git";

// Intent: a full check reports the same result whatever git settings the shell that runs it carries.
describe("git in the tests (intent: no git setting of the shell or the person changes a result)", () => {
  it("drops an address rewrite, forced signing and a GIT_DIR, from the shell and the person's file", () => {
    const home = tempDir("home");
    writeFileSync(
      path.join(home, ".gitconfig"),
      '[commit]\n\tgpgsign = true\n[gpg]\n\tprogram = false\n[url "git@github.com:"]\n\tinsteadOf = https://github.com/\n',
    );
    const env: NodeJS.ProcessEnv = {
      PATH: process.env.PATH,
      HOME: home,
      GIT_DIR: path.join(home, "elsewhere"),
      GIT_CONFIG_PARAMETERS:
        "'url.http://127.0.0.1:8080/github.com/.insteadOf=https://github.com/'",
    };
    isolateGit(env);

    const dir = tempDir("isolated");
    const git = (...args: string[]) =>
      execFileSync("git", args, { cwd: dir, env, encoding: "utf8" }).trim();
    git("init", "--quiet");
    git("remote", "add", "origin", ADDRESS);
    git("commit", "--quiet", "--allow-empty", "--message", "start");
    expect(git("remote", "get-url", "origin")).toBe(ADDRESS);
    expect(git("log", "--format=%an <%ae> %s")).toBe("Test Author <author@example.test> start");
  });

  it("holds for every test file, which commits as the fixed author without naming one", () => {
    const ident = execFileSync("git", ["var", "GIT_AUTHOR_IDENT"], {
      cwd: tempDir("isolated"),
      encoding: "utf8",
    });
    expect(ident).toContain("Test Author <author@example.test>");
  });
});
