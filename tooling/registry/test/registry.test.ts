import { writeFileSync, mkdirSync, cpSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildRegistry } from "../src/build.js";
import { PRO_NOTICE_HEADER, proSourceLines } from "../src/check.js";
import { loadRegistry } from "../src/load.js";
import { manifestSchema } from "../src/schema.js";
import {
  check,
  coreItem,
  dotSource,
  foundationItem,
  item,
  manifest,
  proContent,
} from "./helpers.js";
import { tempDir } from "./temp.js";

const realRegistry = new URL("../../../registry", import.meta.url).pathname;

describe("the real registry", () => {
  it("loads the foundation and every shipped component without problems", () => {
    const { items, errors } = loadRegistry(realRegistry);
    expect(errors).toEqual([]);
    const ids = items.map((i) => i.manifest.id);
    expect(ids).toEqual(
      expect.arrayContaining(["button", "merino-ui-core", "merino-ui-foundation"]),
    );
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("manifest schema", () => {
  it("rejects a tier other than free or pro", () => {
    expect(manifestSchema.safeParse({ ...manifest(), tier: "gold" }).success).toBe(false);
  });

  it("rejects a manifest that leaves out the AI guidance", () => {
    const { notesForAI: _omitted, ...rest } = manifest();
    expect(manifestSchema.safeParse(rest).success).toBe(false);
  });

  it("rejects an id that is not kebab-case", () => {
    expect(manifestSchema.safeParse({ ...manifest(), id: "StatusDot" }).success).toBe(false);
  });
});

// Intent: the approved piece "What are you building?": the product groups are data beside
// each item, so a new item must name its own.
describe("an item's products", () => {
  const unnamed = () => {
    const { buildsFor: _omitted, ...rest } = manifest();
    return rest;
  };

  it.each(["component", "block", "screen"] as const)("must be named by a new %s", (kind) => {
    expect(manifestSchema.safeParse({ ...unnamed(), kind }).success).toBe(false);
    expect(manifestSchema.safeParse({ ...unnamed(), kind, buildsFor: [] }).success).toBe(true);
  });

  it("are refused on a motion recipe, which the groups do not list", () => {
    expect(manifestSchema.safeParse({ ...unnamed(), kind: "motion" }).success).toBe(true);
    expect(manifestSchema.safeParse({ ...unnamed(), kind: "motion", buildsFor: [] }).success).toBe(
      false,
    );
  });

  it("are only the ones the page offers", () => {
    expect(manifestSchema.safeParse({ ...manifest(), buildsFor: ["online-shop"] }).success).toBe(
      true,
    );
    expect(manifestSchema.safeParse({ ...manifest(), buildsFor: ["web-shop"] }).success).toBe(
      false,
    );
  });
});

describe("loadRegistry", () => {
  it("reports a manifest whose id differs from its folder and a file that does not exist", () => {
    const dir = tempDir("reg");
    const folder = path.join(dir, "components", "other-name");
    mkdirSync(folder, { recursive: true });
    writeFileSync(path.join(folder, "manifest.json"), JSON.stringify(manifest()));
    const { errors } = loadRegistry(dir);
    expect(errors).toEqual([
      'components/other-name: id "status-dot" must equal the folder name',
      'components/other-name: file "status-dot.tsx" does not exist',
      'components/other-name: usage file "usage.tsx" does not exist',
    ]);
  });

  it("reports a kind placed in the wrong folder", () => {
    const dir = tempDir("reg");
    cpSync(
      path.join(realRegistry, "components", "status-dot"),
      path.join(dir, "blocks", "status-dot"),
      {
        recursive: true,
      },
    );
    expect(loadRegistry(dir).errors).toEqual([
      'blocks/status-dot: kind "component" does not belong in the blocks folder',
    ]);
  });
});

describe("buildRegistry", () => {
  it("keeps pro items and their source out of the public output", () => {
    const free = item();
    const pro = item(
      { id: "pro-thing", tier: "pro", files: [{ path: "pro-thing.tsx" }] },
      proContent,
    );
    const built = buildRegistry([free, pro]);
    expect([...built.public.keys()].sort()).toEqual([
      "catalog.json",
      "docs/status-dot.md",
      "llms-full.txt",
      "llms-small.txt",
      "llms.txt",
      "r/status-dot.json",
      "registry.json",
    ]);
    expect([...built.private.keys()].sort()).toEqual(["r/pro-thing.json", "registry.json"]);
    expect(
      [...built.public.get("registry.json")!, ...built.public.get("r/status-dot.json")!].join(""),
    ).not.toContain("pro-thing");
  });

  // Intent: shadcn searches and lists a catalog only when it names a homepage ("homepage: Invalid
  // input" on the live registry).
  it("names the address it is served from as each catalog's homepage", () => {
    const built = buildRegistry([item()], { baseUrl: "https://ui.example.test/" });
    for (const catalog of [built.public, built.private]) {
      expect(JSON.parse(catalog.get("registry.json")!)).toMatchObject({
        homepage: "https://ui.example.test",
      });
    }
  });

  it("writes shadcn item JSON with the source file inline", () => {
    const built = buildRegistry([item()]);
    const json = JSON.parse(built.public.get("r/status-dot.json") ?? "") as {
      name: string;
      type: string;
      files: { path: string; type: string; content: string }[];
    };
    expect(json.name).toBe("status-dot");
    expect(json.type).toBe("registry:ui");
    expect(json.files[0]).toMatchObject({
      path: "status-dot/status-dot.tsx",
      content: dotSource.replace('"@merino-ui/core"', '"./core"'),
    });
  });
});

describe("registry check", () => {
  it("passes for a sound registry", async () => {
    expect(await check([item()])).toEqual([]);
  });

  it("fails when a free item depends on a pro item", async () => {
    const pro = item(
      { id: "pro-thing", tier: "pro", files: [{ path: "pro-thing.tsx" }] },
      proContent,
    );
    const free = item(
      { registryDependencies: ["pro-thing", "merino-ui-core"] },
      'import { ProThing } from "../pro-thing/pro-thing";\nexport const StatusDot = ProThing;\n',
    );
    expect(await check([free, pro])).toEqual([
      'status-dot: free item depends on pro item "pro-thing"',
    ]);
  });

  it("lets a pro item depend on a free item only when its files use it (intent: an install brings only what the item uses)", async () => {
    const pro = (content: string) =>
      item(
        {
          id: "pro-thing",
          tier: "pro",
          registryDependencies: ["status-dot", "merino-ui-core"],
          files: [{ path: "pro-thing.tsx" }],
        },
        content,
      );
    const using = `${PRO_NOTICE_HEADER}\nimport { StatusDot } from "../status-dot/status-dot";\nexport const ProThing = StatusDot;\n`;
    expect(await check([item(), pro(using)])).toEqual([]);
    expect(await check([item(), pro(proContent)])).toEqual([
      'pro-thing: registryDependencies lists "status-dot", which none of its files imports; an example\'s items are named on its page, not installed',
    ]);
  });

  it("lets a pro item import a file of a free item it depends on, and rewrites it to the installed path (intent: Pro items are built on free items)", async () => {
    const proSource = `${PRO_NOTICE_HEADER}\nimport { StatusDot } from "../status-dot/status-dot";\nexport function ProThing() { return StatusDot; }\n`;
    const pro = item(
      {
        id: "pro-thing",
        tier: "pro",
        registryDependencies: ["status-dot", "merino-ui-core"],
        files: [{ path: "pro-thing.tsx" }],
      },
      proSource,
    );
    const items = [item(), pro];
    expect(await check(items)).toEqual([]);
    const built = buildRegistry(items);
    const json = JSON.parse(built.private.get("r/pro-thing.json")!) as {
      files: { content: string }[];
    };
    expect(json.files[0]?.content).toContain('from "./status-dot"');
  });

  // Intent: a cover file opens its drawing settings with fixed lines, which a free and a Pro
  // cover may both carry without the Pro one counting as copied.
  it("counts no drawing setting's opening line as Pro source, and every other line of the scene", () => {
    const pro = item({ id: "pro-thing", tier: "pro", files: [{ path: "pro-thing.tsx" }] });
    const cover = [
      "export const drawingPart = '[data-slot=\"status-dot\"]';",
      "export function Drawing() {",
      '  return <ProThing label="a scene of its own" />;',
    ].join("\n");
    const lines = proSourceLines([
      { ...pro, extra: [{ path: "pro-thing.cover.tsx", content: cover }] },
    ])
      .filter((found) => found.label.endsWith(".cover.tsx"))
      .map((found) => found.line);
    expect(lines).toEqual(['return <ProThing label="a scene of its own" />;']);
  });

  it("fails when a sibling import names an item the manifest does not depend on or a file it lacks", async () => {
    const make = (specifier: string, deps: string[]) =>
      item(
        {
          id: "pro-thing",
          tier: "pro",
          registryDependencies: deps,
          files: [{ path: "pro-thing.tsx" }],
        },
        `${PRO_NOTICE_HEADER}\nimport { x } from "${specifier}";\nexport const ProThing = x;\n`,
      );
    expect(await check([item(), make("../status-dot/status-dot", ["merino-ui-core"])])).toEqual([
      'pro-thing/pro-thing.tsx: imports "../status-dot/status-dot" but registryDependencies lacks "status-dot"',
    ]);
    expect(
      await check([item(), make("../status-dot/nope", ["status-dot", "merino-ui-core"])]),
    ).toEqual([
      'pro-thing/pro-thing.tsx: import "../status-dot/nope" is not a file of item "status-dot"',
    ]);
  });

  it("fails on a registry dependency that does not exist and on a cycle", async () => {
    const a = item({ registryDependencies: ["ghost", "other"] });
    const b = item({ id: "other", registryDependencies: ["status-dot"] });
    const errors = await check([a, b]);
    expect(errors).toContain(
      'status-dot: registryDependency "ghost" is not an item in this registry',
    );
    expect(errors).toContain(
      "registryDependencies form a cycle: status-dot -> other -> status-dot",
    );
  });

  it("fails on dependencies that are not real npm names", async () => {
    const errors = await check([
      item({ dependencies: ["Not A Package", "fs", "react", "motion@latest"] }),
    ]);
    expect(errors).toEqual([
      'status-dot: dependency "Not A Package" is not a valid npm package name',
      'status-dot: dependency "fs" is a Node built-in, not an npm package',
      'status-dot: "react" is a peer dependency of the host app; do not list it',
      'status-dot: dependency "motion@latest" has an invalid version range',
    ]);
  });

  it("rejects the workspace specifier as an npm dependency, because shadcn would try to install it (intent: shadcn add select must work)", async () => {
    expect(await check([item({ dependencies: ["@merino-ui/core"] })])).toEqual([
      'status-dot: "@merino-ui/core" is the workspace specifier, not an npm package; list "merino-ui-core" in registryDependencies',
    ]);
  });

  it("looks names up on npm when asked, skipping this repo's own packages", async () => {
    const asked: string[] = [];
    const errors = await check(
      [item({ dependencies: ["@merino-ui/tokens", "motion", "no-such-package-xyz"] }, dotSource)],
      {
        npmExists: (name) => {
          asked.push(name);
          return Promise.resolve(name !== "no-such-package-xyz");
        },
      },
    );
    expect(asked).toEqual(["motion", "no-such-package-xyz"]);
    expect(errors).toEqual(['dependency "no-such-package-xyz" does not exist on npm']);
  });

  it("fails when a file imports a package its manifest does not declare", async () => {
    const source = `import { motion } from "motion/react";\nexport const Fade = motion;\n`;
    expect(await check([item({}, source)])).toEqual([
      'status-dot/status-dot.tsx: imports "motion" but it is not in dependencies',
    ]);
  });

  it("fails when a relative import points outside the item's files", async () => {
    const source = `import { x } from "./missing";\nexport const y = x;\n`;
    expect(await check([item({}, source)])).toEqual([
      `status-dot/status-dot.tsx: import "./missing" is not one of the item's files`,
    ]);
  });

  it("fails when a file uses hooks or context without a use client directive (Next.js App Router)", async () => {
    const hook = `import { useState } from "react";\nexport function Counter() { return useState(0); }\n`;
    expect(await check([item({}, hook)])).toEqual([
      'status-dot/status-dot.tsx: uses hooks or context but lacks a "use client" directive, which Next.js App Router needs',
    ]);
    expect(await check([item({}, `"use client";\n\n${hook}`)])).toEqual([]);
    expect(await check([item({}, `// note\n/* more */\n'use client'\n${hook}`)])).toEqual([]);
  });

  // Intent: the fix of the Pro install test, where Next.js refused to build an app that imports
  // the Planner screen's motion files from a server page.
  it("fails when a file defines a class component without a use client directive", async () => {
    const source = `import { Component } from "react";\nexport class Glide extends Component {}\n`;
    expect(await check([item({}, source)])).toEqual([
      'status-dot/status-dot.tsx: defines a class component but lacks a "use client" directive, which Next.js App Router needs',
    ]);
    expect(await check([item({}, `"use client";\n\n${source}`)])).toEqual([]);
  });

  it("fails when two items export the same name", async () => {
    const other = item({ id: "other-dot", files: [{ path: "other-dot.tsx" }] }, dotSource);
    expect(await check([item(), other])).toEqual([
      'export name "StatusDot" is exported by both status-dot and other-dot',
    ]);
  });

  it("requires the licence header on every pro file and forbids it on free files", async () => {
    const pro = item({ id: "pro-thing", tier: "pro", files: [{ path: "pro-thing.tsx" }] });
    const free = item({}, `${PRO_NOTICE_HEADER}\n${dotSource}`);
    expect(await check([free, pro])).toEqual([
      "status-dot/status-dot.tsx: free file carries the pro licence notice",
      "pro-thing/pro-thing.tsx: pro file must start with the licence notice header",
      "public output r/status-dot.json: carries the pro licence notice",
    ]);
  });

  it("fails when the built output drifted from its source, has strays, or was never built", async () => {
    const items = [item(), coreItem(), foundationItem()];
    const built = buildRegistry(items);
    const drifted = new Map(built.public);
    drifted.set("r/status-dot.json", "{}\n");
    drifted.set("r/stray.json", "{}\n");
    expect(await check(items, { disk: { public: drifted, private: built.private } })).toEqual([
      'dist/registry/public/r/status-dot.json: differs from its source; run "pnpm registry:build"',
      "dist/registry/public/r/stray.json: built file has no source item",
    ]);
    expect(await check(items, { disk: { public: null, private: null } })).toEqual([
      'dist/registry/public: not built; run "pnpm registry:build"',
      'dist/registry/private: not built; run "pnpm registry:build"',
    ]);
  });

  it("fails when the committed JSON Schema is stale", async () => {
    expect(await check([item()], { schemaFile: "{}\n" })).toEqual([
      'registry/manifest.schema.json is missing or stale; run "pnpm registry:schema"',
    ]);
  });
});

describe("the foundation item", () => {
  // Intent: installing the foundation brings the typeface its stylesheet names, with no further step.
  it("lists the typeface package its stylesheet imports", () => {
    const { items } = loadRegistry(realRegistry);
    const foundation = items.find((i) => i.manifest.id === "merino-ui-foundation")!;
    const css = foundation.files.find((f) => f.path === "merino-ui.css")!.content;
    expect(css).toMatch(/^@import "@fontsource-variable\/instrument-sans";$/m);
    expect(foundation.manifest.dependencies).toContain(
      "@fontsource-variable/instrument-sans@^6.0.0",
    );
  });

  it("is a free style item that installs both generated files into the project", () => {
    const { items } = loadRegistry(realRegistry);
    const foundation = items.find((i) => i.manifest.id === "merino-ui-foundation")!;
    expect(foundation.manifest.tier).toBe("free");
    expect(buildRegistry(items).public.get("r/merino-ui-foundation.json")).toContain(
      '"type": "registry:style"',
    );
    const installed = JSON.parse(
      buildRegistry(items).public.get("r/merino-ui-foundation.json")!,
    ) as {
      files: { target: string }[];
    };
    expect(installed.files.map((f) => f.target)).toEqual([
      "components/merino-ui/merino-ui.css",
      "components/merino-ui/merino-ui-tailwind.css",
    ]);
  });

  it("is a registry dependency of every component, so items never reinstall it", () => {
    const { items } = loadRegistry(realRegistry);
    for (const { manifest } of items.filter((i) => i.manifest.kind === "component")) {
      expect(manifest.registryDependencies, manifest.id).toContain("merino-ui-foundation");
    }
  });
});
