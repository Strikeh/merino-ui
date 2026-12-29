import { describe, expect, it } from "vitest";
import { buildRegistry } from "../src/build.js";
import { findProLeaks, PRO_NOTICE_HEADER, proSourceLines } from "../src/check.js";
import { llmsTxt, type Listed } from "../src/docs.js";
import { loadRegistry } from "../src/load.js";
import { rewriteCoreImports, usageForDocs } from "../src/rewrite.js";
import { check, coreItem, foundationItem, item } from "./helpers.js";

const realRegistry = new URL("../../../registry", import.meta.url).pathname;
const BASE = "https://example.test";

/** Source that only a pro file has, long enough to count as distinctive. */
const proSecret = 'const proOnlyLabel = "mesh" + computeStopsForMeshBackground(seed, 12);';
const proFile = `${PRO_NOTICE_HEADER}\nexport function Mesh() {\n  ${proSecret}\n  return proOnlyGradientStops;\n}\n`;
const proItem = () =>
  item(
    { id: "mesh-hero", tier: "pro", kind: "block", files: [{ path: "mesh-hero.tsx" }] },
    proFile,
  );

describe("relative imports in built items (intent: no tsconfig change after install)", () => {
  it("turns the workspace specifier into the path of the installed core folder", () => {
    const source = `import { cn } from "@merino-ui/core";\nexport * from '@merino-ui/core';\n`;
    expect(
      rewriteCoreImports(
        "a.tsx",
        source,
        "components/merino-ui/button.tsx",
        "components/merino-ui/core",
      ),
    ).toBe(`import { cn } from "./core";\nexport * from './core';\n`);
    expect(
      rewriteCoreImports(
        "a.tsx",
        source,
        "components/merino-ui/deep/a.tsx",
        "components/merino-ui/core",
      ),
    ).toBe(`import { cn } from "../core";\nexport * from '../core';\n`);
  });

  it("leaves a string that only looks like the specifier alone", () => {
    const source = `const note = "import from @merino-ui/core";\n`;
    expect(
      rewriteCoreImports("a.ts", source, "components/merino-ui/a.ts", "components/merino-ui/core"),
    ).toBe(source);
  });

  it("builds every real item without a workspace import and with files in one folder", () => {
    const { items } = loadRegistry(realRegistry);
    const built = buildRegistry(items, { baseUrl: BASE });
    for (const [file, content] of built.public) {
      if (!file.startsWith("r/")) continue;
      const json = JSON.parse(content) as { files: { target: string; content: string }[] };
      for (const f of json.files) {
        expect(f.target, file).toMatch(
          /^(components\/merino-ui|~\/\.(claude|agents)\/skills\/merino-ui)\//,
        );
        expect(f.content, file).not.toContain("@merino-ui/core");
      }
    }
  });

  it("points registry dependencies at absolute URLs, because bare names resolve against shadcn's own registry", () => {
    const { items } = loadRegistry(realRegistry);
    const button = JSON.parse(
      buildRegistry(items, { baseUrl: BASE }).public.get("r/button.json")!,
    ) as {
      registryDependencies: string[];
    };
    expect(button.registryDependencies).toEqual([
      `${BASE}/r/merino-ui-foundation.json`,
      `${BASE}/r/merino-ui-core.json`,
      `${BASE}/r/kbd.json`,
    ]);
  });

  it("names a pro item's pro dependency as @merino-ui-pro/<id>, the only form that carries the token header", () => {
    const base = proItem();
    const next = item(
      {
        id: "mesh-page",
        tier: "pro",
        kind: "block",
        files: [{ path: "mesh-page.tsx" }],
        registryDependencies: ["mesh-hero", "status-dot", "merino-ui-core"],
      },
      proFile.replace("Mesh", "MeshPage"),
    );
    const out = buildRegistry([item(), coreItem(), base, next], { baseUrl: BASE }).private;
    const json = JSON.parse(out.get("r/mesh-page.json")!) as { registryDependencies: string[] };
    expect(json.registryDependencies).toEqual([
      "@merino-ui-pro/mesh-hero",
      `${BASE}/r/status-dot.json`,
      `${BASE}/r/merino-ui-core.json`,
    ]);
  });
});

describe("AI-readable outputs of the real registry", () => {
  const { items } = loadRegistry(realRegistry);
  const out = buildRegistry(items, { baseUrl: BASE }).public;
  const free = items.filter((i) => i.manifest.tier === "free");

  it("writes one markdown page per free item with the fixed sections in order", () => {
    const headings = [
      "When to use",
      "When not to use",
      "Install",
      "Usage",
      "API",
      "Keyboard",
      "Accessibility",
      "Motion",
      "Responsive",
      "Notes for AI",
    ];
    for (const { manifest } of free) {
      const page = out.get(`docs/${manifest.id}.md`);
      expect(page, manifest.id).toBeDefined();
      const found = [...page!.matchAll(/^## (.+)$/gm)].map((m) => m[1]);
      const expected =
        manifest.kind === "foundation"
          ? headings
          : [...headings.slice(0, 4), "Examples", ...headings.slice(4), "Related"];
      // Whoever installs another company's artwork reads that company's rules before the install steps.
      if (manifest.artwork) expected.splice(2, 0, "Artwork rules");
      // A motion recipe that names the items following it ends with the one extra section.
      if (manifest.usedBy?.length) expected.push("Used by");
      expect(found, manifest.id).toEqual(expected);
    }
  });

  it("shows a usage example with imports a project can write, and both install forms", () => {
    const page = out.get("docs/dialog.md")!;
    expect(page).toContain('import { Button } from "@/components/merino-ui/button";');
    expect(page).toContain("npx shadcn@latest add @merino-ui/dialog");
    expect(page).toContain(`npx shadcn@latest add ${BASE}/r/dialog.json`);
    expect(page).toContain(`"@merino-ui": "${BASE}/r/{name}.json"`);
  });

  it("links every free item from llms.txt and repeats every page in llms-full.txt", () => {
    const llms = out.get("llms.txt")!;
    const full = out.get("llms-full.txt")!;
    expect(llms.startsWith("# Merino UI\n")).toBe(true);
    for (const { manifest } of free) {
      expect(llms).toContain(`[${manifest.title}](${BASE}/${manifest.id}/markdown)`);
      expect(full).toContain(out.get(`docs/${manifest.id}.md`)!);
    }
    expect(out.get("llms-small.txt")!.length).toBeLessThan(full.length / 4);
  });

  // Intent (task goal): recipe counts appear in the catalog and in llms.txt.
  it("publishes the free motion recipe count in catalog.json and llms.txt", () => {
    const motion = free.filter((i) => i.manifest.kind === "motion").length;
    expect(motion).toBeGreaterThanOrEqual(16);
    const catalog = JSON.parse(out.get("catalog.json")!) as { counts: Record<string, number> };
    expect(catalog.counts["motion"]).toBe(items.filter((i) => i.manifest.kind === "motion").length);
    expect(out.get("llms.txt")).toContain(`${motion} free motion recipes.`);
  });
});

describe("catalog.json (intent: pro metadata is listed, pro source never)", () => {
  it("lists a pro item with metadata only", () => {
    const out = buildRegistry([item(), coreItem(), proItem()], { baseUrl: BASE }).public;
    const catalog = JSON.parse(out.get("catalog.json")!) as {
      items: { id: string; tier: string; install: unknown; docs: unknown; source: unknown }[];
    };
    expect(catalog.items.map((i) => [i.id, i.tier])).toEqual([
      ["merino-ui-core", "free"],
      ["status-dot", "free"],
      ["mesh-hero", "pro"],
    ]);
    const pro = catalog.items.find((i) => i.id === "mesh-hero")!;
    expect(pro).toMatchObject({ install: null, docs: null, source: null });
    expect(out.get("catalog.json")).not.toContain("computeStopsForMeshBackground");
    expect(findProLeaks([item(), coreItem(), proItem()], out)).toEqual([]);
  });
});

describe("pro leak guard (intent: any pro file or pro source text in a public output fails)", () => {
  const items = () => [item(), coreItem(), proItem()];
  const clean = () => buildRegistry(items(), { baseUrl: BASE }).public;

  it("passes for the real build of a registry that has a pro item", () => {
    expect(findProLeaks(items(), clean())).toEqual([]);
  });

  it("fails when a pro line is copied into a markdown page, raw or JSON-escaped", () => {
    const raw = clean();
    raw.set("docs/status-dot.md", `# x\n\n${proSecret}\n`);
    expect(findProLeaks(items(), raw)[0]).toContain(
      "contains a distinctive line of pro file mesh-hero/mesh-hero.tsx",
    );

    const escaped = clean();
    escaped.set("r/status-dot.json", JSON.stringify({ content: `a\n  ${proSecret}\n` }));
    expect(findProLeaks(items(), escaped)).toHaveLength(1);
  });

  it("fails on a pro item's file in the public tree and on the licence marker", () => {
    const planted = clean();
    planted.set("r/pro/mesh-hero.json", "{}");
    planted.set("docs/mesh-hero.md", "# Mesh hero");
    planted.set("llms.txt", `${planted.get("llms.txt")!}\n// @merino-license: pro\n`);
    expect(findProLeaks(items(), planted).sort()).toEqual(
      [
        'public output docs/mesh-hero.md: path belongs to pro item "mesh-hero"',
        "public output llms.txt: carries the pro licence notice",
        "public output r/pro/mesh-hero.json: pro items are never public",
        'public output r/pro/mesh-hero.json: path belongs to pro item "mesh-hero"',
      ].sort(),
    );
  });

  const shared = "export const shared = createSharedHelperValue(1, 2, 3);";
  const proWith = () =>
    item(
      { id: "mesh-hero", tier: "pro", files: [{ path: "mesh-hero.tsx" }] },
      `${PRO_NOTICE_HEADER}\n${shared}\n`,
    );
  const freeCopies = (ids: string[]) =>
    ids.map((id) => item({ id, files: [{ path: `${id}.tsx` }] }, `${shared}\n`));

  it("flags a pro line that many free items repeat: provenance is not inferred from copy count", () => {
    const items = [...freeCopies(["alpha", "beta", "gamma", "delta"]), coreItem(), proWith()];
    expect(findProLeaks(items, buildRegistry(items).public).join("\n")).toContain(
      "distinctive line of pro file mesh-hero/mesh-hero.tsx",
    );
  });

  it("ignores import lines and reviewed shared lines only, whoever else carries them", () => {
    const sharedLine = "export const cn = (...a: string[]) => a.join(' ');";
    const importLine = 'import { SomethingLongEnough } from "../some-long-module";';
    const pro = item(
      { id: "mesh-hero", tier: "pro", files: [{ path: "mesh-hero.tsx" }] },
      `${PRO_NOTICE_HEADER}\n${sharedLine}\n${importLine}\n`,
    );
    const items = [coreItem(), pro];
    expect(proSourceLines(items).map((l) => l.line)).toContain(sharedLine);
    expect(proSourceLines(items).map((l) => l.line)).not.toContain(importLine);
    expect(proSourceLines(items, [sharedLine]).map((l) => l.line)).not.toContain(sharedLine);
  });

  it("names the file and rule, never the matched source", () => {
    const items = [...freeCopies(["alpha"]), coreItem(), proWith()];
    const message = findProLeaks(items, buildRegistry(items).public).join("\n");
    expect(message).toContain("distinctive line of pro file mesh-hero/mesh-hero.tsx");
    expect(message).not.toContain("createSharedHelperValue");
  });
});

describe("usageForDocs", () => {
  it("maps relative imports to installed paths and the core specifier to the core folder", () => {
    const installed = new Map([["button", "button"]]);
    expect(
      usageForDocs(
        `import { B } from "../button/button";\nimport { cn } from "@merino-ui/core";\n`,
        installed,
      ),
    ).toBe(
      `import { B } from "@/components/merino-ui/button";\nimport { cn } from "@/components/merino-ui/core";\n`,
    );
  });
});

describe("agent skill item (intent: every agent finds the skill, with or without our MCP server)", () => {
  const skill = () => {
    const built = buildRegistry(loadRegistry(realRegistry).items, { baseUrl: BASE });
    const json = JSON.parse(built.public.get("r/merino-ui-skill.json") ?? "{}") as {
      type: string;
      files: { target: string; content: string }[];
    };
    return { json, markdown: built.public.get("docs/merino-ui-skill.md") };
  };
  const files = [
    "SKILL.md",
    "INSTRUCTIONS.md",
    "references/pages.md",
    "references/design.md",
    "references/motion.md",
    "references/accessibility.md",
    "references/composition.md",
    "references/look.md",
    "references/review-checklist.md",
  ];

  it("installs each file into both skill folders at the project root", () => {
    const { json, markdown } = skill();
    expect(json.files.map((f) => f.target)).toEqual([
      ...files.map((f) => `~/.claude/skills/merino-ui/${f}`),
      ...files.map((f) => `~/.agents/skills/merino-ui/${f}`),
    ]);
    expect(markdown).toContain(
      "Files land in `.claude/skills/merino-ui/` and `.agents/skills/merino-ui/` at the project root",
    );
  });

  it("is a registry:item, which the shadcn CLI installs without components.json", () => {
    expect(skill().json.type).toBe("registry:item");
  });

  it("names the site's own address for the plain files that stand in for the server", () => {
    const main = skill().json.files[0]?.content;
    expect(main).toContain(`Fetch them from \`${BASE}\`.`);
    expect(main).toContain(`npx shadcn@latest add ${BASE}/r/<item>.json`);
    expect(main).not.toContain("merino-ui.com");
  });
});

describe("release version in the built registry (intent: registry and repository carry one version)", () => {
  it("writes version.json only when a version is given, and the check notices a stale one", async () => {
    const items = [coreItem(), foundationItem(), item()];
    expect(buildRegistry(items).public.has("version.json")).toBe(false);
    const built = buildRegistry(items, { version: "1.2.0" });
    expect(JSON.parse(built.public.get("version.json") ?? "")).toEqual({
      name: "merino-ui",
      version: "1.2.0",
    });
    const stale = buildRegistry(items, { version: "1.1.0" });
    const errors = await check(items, {
      version: "1.2.0",
      disk: { public: stale.public, private: stale.private },
    });
    expect(errors).toEqual([
      'dist/registry/public/version.json: differs from its source; run "pnpm registry:build"',
    ]);
  });
});

// Intent: the approved plan for the AI section: llms.txt carries an AI heading, after Screens and before Motion.
describe("llms.txt sections", () => {
  const listed = (id: string, kind: Listed["manifest"]["kind"], category: string): Listed => ({
    manifest: { id, kind, tier: "free", title: id, description: "A thing.", category },
  });

  it("lists AI items of any kind under AI and nowhere else", () => {
    const text = llmsTxt(
      [
        listed("button", "component", "actions"),
        listed("home-screen", "screen", "app"),
        listed("prompt-field", "component", "ai"),
        listed("rise-in", "motion", "motion"),
      ],
      BASE,
    );
    const rows = text
      .split("\n")
      .filter((line) => /^(## |- \[(button|home|prompt|rise))/.test(line));
    expect(rows.map((line) => line.replace(/\].*$/, "]")).slice(0, 8)).toEqual([
      "## Components",
      "- [button]",
      "## Screens",
      "- [home-screen]",
      "## AI",
      "- [prompt-field]",
      "## Motion recipes",
      "- [rise-in]",
    ]);
  });
});
