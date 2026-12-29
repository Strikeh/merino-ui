import { readFileSync } from "node:fs";
import path from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import { loadRegistry } from "../src/load.js";

// Intent: the page guide the agent skill ships names, per page, the free items to install and the props
// they need, so an agent writes the page without reading the catalog or the items' pages. A Pro item in
// it, an item its command does not install, or a prop an item does not have would send the agent wrong.

const registry = path.resolve(import.meta.dirname, "../../../registry");
const guide = readFileSync(
  path.join(registry, "foundation/merino-ui-skill/references/pages.md"),
  "utf8",
);
const items = new Map(
  loadRegistry(registry).items.map((item) => [item.manifest.id, item.manifest]),
);

const pages = guide
  .split(/^## /m)
  .filter((section) => section.includes("```tsx"))
  .map((section) => {
    const installed = /for i in ([a-z0-9 -]+); do echo/.exec(section)?.[1]?.split(" ") ?? [];
    const code = /```tsx\n([\s\S]*?)```/.exec(section)?.[1] ?? "";
    const imported = [...code.matchAll(/from "@\/components\/merino-ui\/([a-z0-9-]+)"/g)].map(
      (match) => match[1] as string,
    );
    return { title: section.split("\n")[0] as string, installed, imported, code };
  });

describe("page guide", () => {
  it("covers lists, settings, forms and overviews", () => {
    expect(pages.map((page) => page.title)).toEqual([
      "A list of records",
      "A settings page",
      "A form",
      "An overview",
    ]);
  });

  it.each(pages)("$title installs only free items, and each one it imports", (page) => {
    expect(page.installed.filter((id) => items.get(id)?.tier !== "free")).toEqual([]);
    expect(page.imported.filter((id) => !page.installed.includes(id))).toEqual([]);
    expect(page.imported.length).toBeGreaterThan(0);
  });

  it("has code that type-checks against the items", () => {
    const config = ts.getParsedCommandLineOfConfigFile(
      path.join(registry, "tsconfig.json"),
      {},
      { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => {} },
    );
    const installedPaths: ts.MapLike<string[]> = Object.fromEntries(
      pages
        .flatMap((page) => page.imported)
        .map((id) => [`@/components/merino-ui/${id}`, [path.join(registry, "components", id, id)]]),
    );
    const options: ts.CompilerOptions = {
      ...config?.options,
      noEmit: true,
      paths: { ...config?.options.paths, ...installedPaths },
    };
    const sources = new Map(
      pages.map((page, index) => [path.join(registry, `page-guide-${index}.tsx`), page.code]),
    );
    const host = ts.createCompilerHost(options);
    const fileExists = host.fileExists.bind(host);
    const readFile = host.readFile.bind(host);
    host.fileExists = (file) => sources.has(file) || fileExists(file);
    host.readFile = (file) => sources.get(file) ?? readFile(file);
    const program = ts.createProgram([...sources.keys()], options, host);
    const problems = [...sources.keys()]
      .flatMap((file) => ts.getPreEmitDiagnostics(program, program.getSourceFile(file)))
      .map((problem) => ts.flattenDiagnosticMessageText(problem.messageText, "\n"));
    expect(problems).toEqual([]);
  });
});
