import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import { buildRegistry } from "../src/build.js";
import { PRO_NOTICE_HEADER } from "../src/check.js";
import { llmsSmallTxt, llmsTxt } from "../src/docs.js";
import { loadRegistry, type Item } from "../src/load.js";
import { coverFile, manifestJsonSchema, manifestSchema, type Manifest } from "../src/schema.js";
import { shippedProIds } from "../src/shipped.js";
import {
  check,
  coreItem,
  foundationItem,
  item,
  manifest,
  proContent,
  sourceFor,
} from "./helpers.js";

const realRegistry = new URL("../../../registry", import.meta.url).pathname;
const BASE = "https://example.test";

const example = (n: number) => ({
  title: `Example ${n}`,
  note: "One line.",
  demo: `e${n}.example.tsx`,
});

describe("manifest fields examples, related and default (intent: the task's schema addition)", () => {
  it("accepts a prop default as code text and keeps it optional", () => {
    const parsed = manifest({
      props: [
        { name: "size", type: '"sm" | "md"', default: '"md"', notes: "Height." },
        { name: "label", notes: "Text." },
      ],
    });
    expect(parsed.props.map((p) => p.default)).toEqual(['"md"', undefined]);
  });

  it("rejects a fourth related item and a note over two lines", () => {
    const base = manifest();
    expect(manifestSchema.safeParse({ ...base, related: ["a", "b", "c", "d"] }).success).toBe(
      false,
    );
    expect(
      manifestSchema.safeParse({
        ...base,
        examples: [{ ...example(1), note: "first line\nsecond line" }],
      }).success,
    ).toBe(false);
  });

  it("gives the build and the editor schema the same answer for a note that is blank, padded, over-long or broken across lines", () => {
    const schema = manifestJsonSchema() as {
      properties: {
        examples: {
          items: {
            properties: {
              note: { pattern?: string; allOf?: { pattern: string }[]; maxLength: number };
            };
          };
        };
      };
    };
    const note = schema.properties.examples.items.properties.note;
    const patterns = [note.pattern, ...(note.allOf ?? []).map((p) => p.pattern)]
      .filter((p): p is string => p !== undefined)
      .map((p) => new RegExp(p));
    const editorAccepts = (value: string) =>
      value.length <= note.maxLength && patterns.every((p) => p.test(value));
    const buildAccepts = (value: string) =>
      manifestSchema.safeParse({ ...manifest(), examples: [{ ...example(1), note: value }] })
        .success;
    const cases: [string, boolean][] = [
      ["   ", false],
      ["", false],
      [`${" ".repeat(20)}${"a".repeat(150)}`, false],
      ["a".repeat(160), true],
      ["a".repeat(161), false],
      ["  padded  ", true],
      ["One line.", true],
    ];
    for (const separator of ["\n", "\r", "\u2028", "\u2029", "\u0085"])
      cases.push(
        [`first${separator}second`, false],
        [`${separator}first`, false],
        [`first${separator}`, false],
      );
    for (const [value, accepted] of cases) {
      expect(buildAccepts(value), `build ${JSON.stringify(value.slice(0, 20))}`).toBe(accepted);
      expect(editorAccepts(value), `editor ${JSON.stringify(value.slice(0, 20))}`).toBe(accepted);
    }
  });

  it("rejects a demo file that is not named <name>.example.tsx or leaves the folder", () => {
    for (const demo of ["demo.tsx", "../x.example.tsx", "sub/x.example.tsx", ".x.example.tsx"]) {
      expect(
        manifestSchema.safeParse({ ...manifest(), examples: [{ ...example(1), demo }] }).success,
        demo,
      ).toBe(false);
    }
  });
});

const examples = (count: number) => Array.from({ length: count }, (_, i) => example(i + 1));

/** The most examples the editor schema lets an item of this kind list, read the way an editor reads it. */
function editorCap(kind: Manifest["kind"]): number {
  const schema = manifestJsonSchema() as {
    properties: { examples: { maxItems: number } };
    allOf?: {
      if: { properties: { kind: { enum: string[] } } };
      then: { properties?: { examples: { maxItems: number } } };
    }[];
  };
  const rule = (schema.allOf ?? []).find(
    (r) => r.then.properties?.examples && r.if.properties.kind.enum.includes(kind),
  );
  return Math.min(
    schema.properties.examples.maxItems,
    rule?.then.properties?.examples.maxItems ?? Infinity,
  );
}

describe("example cap per kind (intent: the captain's choice of 22 Dec 2026: a component lists up to six examples, a block or screen up to four, a motion recipe keeps four)", () => {
  const caps: [Manifest["kind"], number][] = [
    ["component", 6],
    ["block", 4],
    ["screen", 4],
    ["motion", 4],
  ];

  it("lets the build accept each kind's cap and reject one more", () => {
    for (const [kind, most] of caps) {
      const base = manifest({ kind });
      expect(manifestSchema.safeParse({ ...base, examples: examples(most) }).success, kind).toBe(
        true,
      );
      expect(
        manifestSchema.safeParse({ ...base, examples: examples(most + 1) }).success,
        kind,
      ).toBe(false);
    }
  });

  it("gives the editor schema the same cap as the build for each kind", () => {
    for (const [kind, most] of caps) expect(editorCap(kind), kind).toBe(most);
  });

  it("names a component with seven examples and passes one with six", async () => {
    const six = item({ examples: examples(6) });
    expect(await check([six])).toEqual([]);
    const seven = item({ examples: examples(6) });
    const extra = example(7);
    seven.manifest.examples.push(extra);
    seven.extra!.push({ ...seven.extra![0]!, path: extra.demo });
    expect(await check([seven])).toEqual([
      "status-dot: lists 7 examples; a component needs 2 to 6",
    ]);
  });

  it("names a block with five examples and passes one with four", async () => {
    const block = (count: number) => {
      const made = item({
        id: "invoice-summary",
        kind: "block",
        files: [{ path: "invoice-summary.tsx" }],
        examples: examples(Math.min(count, 4)),
      });
      for (let n = 5; n <= count; n++) {
        made.manifest.examples.push(example(n));
        made.extra!.push({ ...made.extra![0]!, path: example(n).demo });
      }
      return made;
    };
    const aboutExamples = async (made: ReturnType<typeof item>) =>
      (await check([made])).filter((e) => e.includes("examples"));
    expect(await aboutExamples(block(4))).toEqual([]);
    expect(await aboutExamples(block(5))).toEqual([
      "invoice-summary: lists 5 examples; a block needs 2 to 4",
    ]);
  });
});

describe("cover scene (intent: every tile on the overview shows a picture drawn for it)", () => {
  const withCover = (made: Item, content: string): Item => ({
    ...made,
    extra: made.extra!.map((f) => (f.path.endsWith(".cover.tsx") ? { ...f, content } : f)),
  });

  it("is <id>.cover.tsx for every kind with a tile, and none for a foundation item", () => {
    expect(coverFile({ id: "status-dot", kind: "component" })).toBe("status-dot.cover.tsx");
    expect(coverFile({ id: "rise-in", kind: "motion" })).toBe("rise-in.cover.tsx");
    expect(coverFile({ id: "merino-ui-foundation", kind: "foundation" })).toBeUndefined();
  });

  it("is not named in the manifest, so a tile can never fall back to an example", () => {
    const named = { ...manifest(), cover: "plain.example.tsx" };
    expect(manifestSchema.safeParse(named).success).toBe(false);
  });

  it("names an item without one, or with one that draws nothing", async () => {
    const bare = item();
    bare.extra = bare.extra!.filter((f) => f.path !== "status-dot.cover.tsx");
    expect(await check([bare])).toEqual([
      "status-dot: has no status-dot.cover.tsx, the scene its overview tile shows",
    ]);
    expect(await check([withCover(item(), "export function Tile() { return null; }\n")])).toEqual([
      "status-dot/status-dot.cover.tsx: must export a component named Cover",
    ]);
  });

  it("follows its tier's licence rule, and a free one shows no Pro item", async () => {
    const pro = item({ id: "pro-thing", tier: "pro", files: [{ path: "pro-thing.tsx" }] });
    pro.files[0]!.content = proContent;
    expect(await check([withCover(pro, "export function Cover() { return null; }\n")])).toEqual([
      "pro-thing/pro-thing.cover.tsx: pro cover must start with the licence notice header",
    ]);
    const leak = `import { ProThing } from "../pro-thing/pro-thing";\nexport function Cover() { return ProThing(); }\n`;
    expect(await check([withCover(item(), leak), pro])).toEqual([
      'status-dot/status-dot.cover.tsx: free cover imports pro item "pro-thing"',
    ]);
  });
});

describe("registry check of examples and related (intent: 2 or more working examples, 2-3 links, no free -> Pro)", () => {
  it("passes for the default sound item", async () => {
    expect(await check([item()])).toEqual([]);
  });

  it("names an item with one example or with no related item", async () => {
    const one = item({ examples: [example(1)], related: [] });
    expect(await check([one])).toEqual([
      "status-dot: lists 1 examples; a component needs 2 to 6",
      "status-dot: lists 0 related items; needs 2 to 3",
    ]);
  });

  it("names a related id that is unknown, is the item itself or is listed twice", async () => {
    const bad = item({ related: ["status-dot", "nowhere", "merino-ui-core"] });
    expect(await check([bad])).toEqual([
      "status-dot: related lists the item itself",
      'status-dot: related item "nowhere" is not in this registry',
    ]);
    const twice = item({ related: ["merino-ui-core", "merino-ui-core"] });
    expect(await check([twice])).toEqual(['status-dot: related lists "merino-ui-core" twice']);
  });

  it("lets a free item link to a Pro item without depending on it", async () => {
    const pro = item(
      { id: "pro-thing", tier: "pro", files: [{ path: "pro-thing.tsx" }] },
      `${PRO_NOTICE_HEADER}\n${sourceFor("pro-thing")}`,
    );
    const free = item({ related: ["pro-thing", "merino-ui-core"] });
    expect(await check([free, pro])).toEqual([]);
    expect(free.manifest.registryDependencies).not.toContain("pro-thing");
  });

  it("requires the licence header on a Pro example and forbids it on a free one", async () => {
    const free = item();
    free.extra![0]!.content = `${PRO_NOTICE_HEADER}\n${free.extra![0]!.content}`;
    const pro = item(
      { id: "pro-thing", tier: "pro", files: [{ path: "pro-thing.tsx" }] },
      `${PRO_NOTICE_HEADER}\n${sourceFor("pro-thing")}`,
    );
    pro.extra![1]!.content = pro.extra![1]!.content.split("\n").slice(1).join("\n");
    expect(await check([free, pro])).toEqual([
      "status-dot/plain.example.tsx: free example carries the pro licence notice",
      "pro-thing/inline.example.tsx: pro example must start with the licence notice header",
      "public output docs/status-dot.md: carries the pro licence notice",
      "public output llms-full.txt: carries the pro licence notice",
    ]);
  });

  it("rejects an example that does not export Example, or imports a Pro item or an undeclared package", async () => {
    const bad = item();
    bad.extra![0]!.content = 'import { X } from "./status-dot";\nexport const Other = X;\n';
    bad.extra![1]!.content =
      'import { P } from "../pro-thing/pro-thing";\nimport { cn } from "left-pad";\nexport function Example() { return P + cn; }\n';
    const pro = item(
      { id: "pro-thing", tier: "pro", files: [{ path: "pro-thing.tsx" }] },
      `${PRO_NOTICE_HEADER}\n${sourceFor("pro-thing")}`,
    );
    expect(await check([bad, pro])).toEqual([
      "status-dot/plain.example.tsx: must export a component named Example",
      'status-dot/inline.example.tsx: free example imports pro item "pro-thing"',
      'status-dot/inline.example.tsx: imports "left-pad" but it is not in dependencies',
    ]);
  });

  it("lets two items show each other in an example without installing each other (intent: an install brings only what the item uses)", async () => {
    const button = item({ id: "button", title: "Button", files: [{ path: "button.tsx" }] });
    const dot = item();
    button.extra![0]!.content =
      'import { X } from "./button";\nimport { StatusDot } from "../status-dot/status-dot";\nexport function Example() { return [X, StatusDot]; }\n';
    dot.extra![0]!.content =
      'import { X } from "./status-dot";\nimport { Button } from "../button/button";\nexport function Example() { return [X, Button]; }\n';
    expect(await check([button, dot])).toEqual([]);
  });

  it("asks a hook-using example for a use client directive", async () => {
    const bad = item();
    bad.extra![0]!.content =
      'import { X } from "./status-dot";\nexport function Example() { const [a] = useState(X); return a; }\n';
    expect(await check([bad])).toEqual([
      'status-dot/plain.example.tsx: uses hooks or context but lacks a "use client" directive, which Next.js App Router needs',
    ]);
  });

  it("asks for a use client directive when an example hands a function to a component, not for a mapped callback", async () => {
    const passes = item();
    passes.extra![0]!.content =
      'import { X } from "./status-dot";\nexport function Example() { return <X onClick={() => 1} />; }\n';
    const maps = item();
    maps.extra![0]!.content =
      'import { X } from "./status-dot";\nexport function Example() { return [1].map((n) => <X key={n} />); }\n';
    expect(await check([passes])).toEqual([
      'status-dot/plain.example.tsx: passes a function to a component but lacks a "use client" directive, which Next.js App Router needs',
    ]);
    expect(await check([maps])).toEqual([]);
    passes.extra![0]!.content = `"use client";\n${passes.extra![0]!.content}`;
    expect(await check([passes])).toEqual([]);
  });

  it("reads the Pro ids from a shipped catalog and nothing else", () => {
    const pro = item(
      { id: "mesh-hero", tier: "pro", files: [{ path: "mesh-hero.tsx" }] },
      `${PRO_NOTICE_HEADER}\n${sourceFor("mesh-hero")}`,
    );
    const shipped = buildRegistry([item(), pro, coreItem(), foundationItem()], {
      baseUrl: BASE,
    }).public;
    expect(shippedProIds(shipped)).toEqual(new Set(["mesh-hero"]));
    expect(shippedProIds(null)).toEqual(new Set());
  });

  it("accepts a Pro related id known only from the public catalog, and still names an unknown one", async () => {
    // A checkout without Pro sources loads no Pro item, yet the shipped catalog lists them.
    const free = item({ related: ["merino-ui-core", "mesh-hero", "nowhere"] });
    const publicProIds = new Set(["mesh-hero"]);
    expect(await check([free], { publicProIds })).toEqual([
      'status-dot: related item "nowhere" is not in this registry',
    ]);
    expect(await check([free])).toEqual([
      'status-dot: related item "mesh-hero" is not in this registry',
      'status-dot: related item "nowhere" is not in this registry',
    ]);
  });

  it("reports a listed demo that is missing from the folder or shipped as an item file", () => {
    const root = mkdtempSync(path.join(tmpdir(), "examples-load-"));
    try {
      const dir = path.join(root, "components", "badge");
      cpSync(path.join(realRegistry, "components", "badge"), dir, { recursive: true });
      const file = path.join(dir, "manifest.json");
      const real = JSON.parse(readFileSync(file, "utf8")) as Manifest;
      const [first, second] = real.examples as [
        (typeof real.examples)[number],
        (typeof real.examples)[number],
      ];
      writeFileSync(
        file,
        JSON.stringify({
          ...real,
          examples: [{ ...first, demo: "absent.example.tsx" }, second],
        }),
      );
      expect(loadRegistry(root).errors).toEqual([
        `components/badge: example demo "absent.example.tsx" does not exist or is shipped`,
      ]);
      writeFileSync(
        file,
        JSON.stringify({
          ...real,
          files: [...real.files, { path: second.demo }],
        }),
      );
      expect(loadRegistry(root).errors).toEqual([
        `components/badge: example demo "${second.demo}" does not exist or is shipped`,
      ]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});

describe("outputs carry the fields (intent: markdown, llms.txt and catalog include the new fields)", () => {
  const free = () =>
    item({
      props: [{ name: "size", type: '"sm" | "md"', default: '"md"', notes: "Height." }],
      related: ["merino-ui-core", "mesh-hero"],
      examples: [
        { title: "Plain", note: "The dot with a label.", demo: "plain.example.tsx" },
        { title: "Inline", note: "The dot beside a name.", demo: "inline.example.tsx" },
      ],
    });
  const pro = () =>
    item(
      {
        id: "mesh-hero",
        tier: "pro",
        title: "Mesh hero",
        files: [{ path: "mesh-hero.tsx" }],
        examples: [
          {
            title: "Aurora backdrop",
            note: "Hero over a drifting mesh.",
            demo: "aurora.example.tsx",
          },
          {
            title: "Static fallback",
            note: "Mesh frozen for reduced motion.",
            demo: "frozen.example.tsx",
          },
        ],
      },
      `${PRO_NOTICE_HEADER}\n${sourceFor("mesh-hero")}`,
    );
  const out = () =>
    buildRegistry([free(), pro(), coreItem(), foundationItem()], { baseUrl: BASE }).public;

  it("names what usage and an example need beside the items their own install brings (intent: copied code runs once those are added)", () => {
    const button = item({ id: "button", title: "Button", files: [{ path: "button.tsx" }] });
    const badge = item({ id: "badge", title: "Badge", files: [{ path: "badge.tsx" }] });
    const group = item(
      {
        id: "button-group",
        title: "Button group",
        files: [{ path: "button-group.tsx" }],
        registryDependencies: ["merino-ui-core", "button"],
      },
      'import { Button } from "../button/button";\nexport const ButtonGroup = Button;\n',
    );
    group.extra![0]!.content =
      'import { ButtonGroup } from "./button-group";\nimport { Button } from "../button/button";\nimport { Badge } from "../badge/badge";\nexport function Example() { return [ButtonGroup, Button, Badge]; }\n';
    group.usage.content =
      'import { ButtonGroup } from "./button-group";\nimport { Badge } from "../badge/badge";\n';
    const page = buildRegistry([button, badge, group, coreItem(), foundationItem()], {
      baseUrl: BASE,
    }).public.get("docs/button-group.md")!;
    expect(page).toContain(
      "The dot with a label.\n\nAlso needs `badge`: `npx shadcn@latest add @merino-ui/badge`.\n\n```tsx",
    );
    expect(page).toContain(
      "## Usage\n\nAlso needs `badge`: `npx shadcn@latest add @merino-ui/badge`.\n\n```tsx",
    );
    expect(page).toContain("The dot beside a name.\n\n```tsx");
  });

  it("prints examples with their code, a Default column and a Related list in the markdown page", () => {
    const page = out().get("docs/status-dot.md")!;
    expect(page).toContain(
      '### Plain\n\nThe dot with a label.\n\n```tsx\nimport { X } from "@/components/merino-ui/status-dot";',
    );
    expect(page).toContain(
      '| Name | Type | Default | Notes |\n| --- | --- | --- | --- |\n| `size` | `"sm" \\| "md"` | `"md"` | Height. |',
    );
    expect(page).toContain(
      `## Related\n\nLinks to read next; none of them is installed with this item.\n\n- [Status dot](${BASE}/merino-ui-core/markdown) (\`merino-ui-core\`)\n- \`mesh-hero\`\n`,
    );
  });

  it("keeps the old three-column table when no prop has a default", () => {
    const page = buildRegistry(
      [item({ props: [{ name: "size", notes: "Height." }] }), coreItem(), foundationItem()],
      { baseUrl: BASE },
    ).public.get("docs/status-dot.md")!;
    expect(page).toContain("| Name | Type | Notes |\n| --- | --- | --- |\n| `size` |  | Height. |");
  });

  it("lists related items and example titles in llms.txt, related in llms-small.txt, and both in the free catalog entry only", () => {
    const o = out();
    expect(o.get("llms.txt")).toContain(
      `- [Status dot](${BASE}/status-dot/markdown): A small coloured dot with an accessible label.\n  - Examples: Plain (The dot with a label.); Inline (The dot beside a name.)\n  - Defaults: size="md"\n  - Related: merino-ui-core, mesh-hero\n`,
    );
    expect(o.get("llms-small.txt")).toContain("Related: merino-ui-core, mesh-hero.");
    const catalog = JSON.parse(o.get("catalog.json")!) as { items: Record<string, unknown>[] };
    const entry = (id: string) => catalog.items.find((i) => i.id === id)!;
    expect(entry("status-dot")).toMatchObject({
      related: ["merino-ui-core", "mesh-hero"],
      examples: [
        { title: "Plain", note: "The dot with a label." },
        { title: "Inline", note: "The dot beside a name." },
      ],
    });
    expect(Object.keys(entry("mesh-hero"))).not.toContain("examples");
    expect(Object.keys(entry("mesh-hero"))).not.toContain("related");
    const everything = [...o.values()].join("\n");
    for (const hidden of [
      "Aurora backdrop",
      "Hero over a drifting mesh.",
      "aurora.example.tsx",
      "mesh-hero frozen.example.tsx",
    ])
      expect(everything).not.toContain(hidden);
  });

  it("builds a Pro stub list for llms.txt without the new fields", () => {
    const stub = {
      manifest: {
        id: "p",
        kind: "block" as const,
        tier: "pro" as const,
        title: "P",
        description: "d",
      },
    };
    expect(llmsTxt([stub], BASE)).toContain("- P: d");
    expect(llmsSmallTxt([], BASE)).not.toContain("Related");
  });
});

/**
 * Defaults a component destructures from its props, by owning function: `{ size = "md" }` gives
 * size: `"md"`. Only exported functions count, since a private helper's props are not documented.
 * A default that is a constant or call, not a literal, is kept as `null`: the manifest states it
 * in its own words.
 */
function sourceDefaults(
  content: string,
): { component: string; prop: string; value: string | null }[] {
  const file = ts.createSourceFile(
    "x.tsx",
    content,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  const exported = new Set<string>();
  for (const node of file.statements) {
    if (
      ts.isFunctionDeclaration(node) &&
      node.name &&
      node.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)
    )
      exported.add(node.name.text);
    if (ts.isExportDeclaration(node) && node.exportClause && ts.isNamedExports(node.exportClause))
      for (const spec of node.exportClause.elements)
        exported.add((spec.propertyName ?? spec.name).text);
  }
  const found: { component: string; prop: string; value: string | null }[] = [];
  const visit = (node: ts.Node): void => {
    if (
      ts.isBindingElement(node) &&
      node.initializer &&
      ts.isIdentifier(node.name) &&
      ts.isObjectBindingPattern(node.parent) &&
      ts.isParameter(node.parent.parent) &&
      ts.isFunctionDeclaration(node.parent.parent.parent) &&
      node.parent.parent.parent.name &&
      exported.has(node.parent.parent.parent.name.text)
    ) {
      const init = node.initializer;
      const literal =
        ts.isStringLiteral(init) ||
        ts.isNumericLiteral(init) ||
        init.kind === ts.SyntaxKind.TrueKeyword ||
        init.kind === ts.SyntaxKind.FalseKeyword ||
        init.kind === ts.SyntaxKind.NullKeyword;
      found.push({
        component: node.parent.parent.parent.name.text,
        prop: (node.propertyName ?? node.name).getText(),
        value: literal ? init.getText() : null,
      });
    }
    // A fallback such as `defaultValue ?? []` states the default at runtime without a destructure.
    if (
      ts.isBinaryExpression(node) &&
      node.operatorToken.kind === ts.SyntaxKind.QuestionQuestionToken &&
      ts.isIdentifier(node.left) &&
      /^default[A-Z]/.test(node.left.text)
    ) {
      let owner: ts.Node | undefined = node.parent;
      while (owner && !ts.isFunctionDeclaration(owner)) owner = owner.parent;
      const component = owner && ts.isFunctionDeclaration(owner) ? owner.name?.text : undefined;
      if (component && exported.has(component))
        found.push({ component, prop: node.left.text, value: node.right.getText() });
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  return found;
}

/** The prop names one manifest row documents: "a / b" and "Part: a / b" name a, b. */
const rowNames = (name: string): string[] =>
  name.split(/[/,]/).map(
    (n) =>
      n
        .trim()
        .replace(/^\w+:\s*/, "")
        .split(" ")
        .pop() as string,
  );

/** The component a row is scoped to by a "Part: name" prefix; undefined for a row about the item. */
const rowOwner = (name: string): string | undefined => /^(\w+):\s/.exec(name)?.[1];

describe("the real registry (intent: every item carries 2-6 examples for a component and 2-4 otherwise, 2-3 related items and every default)", () => {
  const { items } = loadRegistry(realRegistry);
  const guided = items.filter((i) => i.manifest.kind !== "foundation");

  it("covers every component, block and screen present in this checkout", () => {
    expect(guided.length).toBeGreaterThan(0);
    for (const { manifest: m } of guided) {
      expect(m.examples.length, m.id).toBeGreaterThanOrEqual(2);
      expect(m.examples.length, m.id).toBeLessThanOrEqual(m.kind === "component" ? 6 : 4);
      expect(m.related.length, m.id).toBeGreaterThanOrEqual(2);
      expect(m.related.length, m.id).toBeLessThanOrEqual(3);
    }
  });

  it("writes literal defaults into llms.txt and the page, each owned by its component", () => {
    const out = buildRegistry(items, { baseUrl: BASE }).public;
    const llms = out.get("llms.txt")!;
    expect(llms).toContain(
      '  - Defaults: variant="divided"; multiple=false; defaultValue=[]; keepMounted=false;',
    );
    expect(llms).toContain(
      '; sideOffset=4; DropdownMenuSubContent: side="right"; DropdownMenuSubContent: sideOffset=2;',
    );
    expect(out.get("docs/toast.md")!).toContain("| `tone` |");
    expect(out.get("docs/toast.md")!).toContain('| `"neutral"` |');
    expect(out.get("docs/dropdown-menu.md")!).toContain("| `DropdownMenuSubContent: side` |");
  });

  it("states the defaults that are computed rather than written as a literal", () => {
    // The source scan reads literals and `defaultX ?? literal` only; these fall back through a helper or the clock.
    const computed: [string, string, string][] = [
      ["date-range-picker", "weekStartsOn", "0"],
      ["date-range-picker", "presets", "Today, Last 7 days, Last 30 days and This month"],
      ["date-range-picker", "today", "the machine's date"],
      ["pricing-table", "locale", "the runtime locale"],
      ["data-table", "rowHeight", "the density's control height"],
      ["deconstructed-carousel", "defaultValue", "the first card's id"],
      ["activity-heatmap", "defaultValue", "the last active day"],
      ["loupe", "defaultPosition", "the first spot, or the middle"],
      ["schedule", "today", "the visitor's date"],
      ["schedule", "defaultSelected", "the work under way"],
      ["code-steps", "defaultValue", "the first step's value"],
      ["span-slider", "defaultValue", "the whole scale"],
      ["month-planner", "defaultMonth", "the month of the open week, or of today"],
      ["month-planner", "weekStartsOn", "the locale's"],
      ["month-planner", "today", "the visitor's date and time"],
      ["month-planner", "timeZone", "the visitor's"],
      ["signature-seal", "today", "the machine's date"],
      ["seesaw", "defaultValue", "the first stop"],
      ["planner-screen", "capacity", "the working hours"],
      ["planner-screen", "defaultMonth", "the month of the open week"],
      ["planner-screen", "defaultOpenWeek", "the week of today"],
      ["planner-screen", "weekStartsOn", "the locale's"],
      ["planner-screen", "today", "the visitor's date and time"],
      ["planner-screen", "timeZone", "the visitor's"],
      ["sign-screen", "status", "from the signers"],
      ["sign-screen", "today", "the visitor's date"],
      ["report-screen", "defaultPeriod", "the last period that is in"],
      ["order-screen", "now", "the visitor's date and time"],
      ["order-screen", "timeZone", "the visitor's"],
      ["cut-in", "defaultPosition", "the end of the call, or halfway along the answer"],
      ["split-payment", "total", "the sum of lines"],
      ["second-knock", "defaultValue", "now"],
      ["second-knock", "now", "the clock, by the minute"],
      ["second-knock", "timeZone", "the reader's own"],
      ["second-knock", "grouped", "true above 40 messages"],
      ["second-knock", "renderBody", "its body as code"],
      ["split-payment", "defaultValue", "even shares within the limits"],
      ["split-payment", "step", "a round amount of at most a hundredth of the total"],
    ];
    for (const [id, prop, expected] of computed) {
      const item = items.find((i) => i.manifest.id === id);
      // A checkout without Pro sources, such as the free-only export, does not hold Pro items.
      if (!item) continue;
      expect(item.manifest.props.find((p) => p.name === prop)?.default, `${id}.${prop}`).toBe(
        expected,
      );
    }
  });

  it("keeps one row per prop name whenever any row of that name states a default", () => {
    const problems: string[] = [];
    for (const { manifest: m } of guided) {
      const names = m.props.map((p) => p.name);
      for (const name of new Set(names.filter((n, i) => names.indexOf(n) !== i)))
        if (m.props.some((p) => p.name === name && p.default !== undefined))
          problems.push(`${m.id}: two rows are named "${name}"; qualify one with its component`);
    }
    expect(problems).toEqual([]);
  });

  it("states in the manifest each default an exported component destructures or falls back to, row by row", () => {
    const problems: string[] = [];
    for (const item of guided) {
      for (const file of item.files.filter((f) => /\.tsx$/.test(f.path))) {
        for (const { component, prop, value } of sourceDefaults(file.content)) {
          const rows = item.manifest.props.filter(
            (p) =>
              rowNames(p.name).includes(prop) &&
              (rowOwner(p.name) === undefined || rowOwner(p.name) === component),
          );
          // A row that groups several props can state only one default, so it states none of them.
          const own = rows.filter((p) => rowNames(p.name).length === 1);
          const stated = own.map((p) => p.default);
          const ok = value === null ? stated.some((d) => d !== undefined) : stated.includes(value);
          if (!ok)
            problems.push(
              `${item.manifest.id}.${prop} (${component}): source says ${value ?? "a computed value"}, rows say ${stated.map(String).join(" or ") || "nothing"}`,
            );
        }
      }
    }
    expect(problems).toEqual([]);
  });
});
