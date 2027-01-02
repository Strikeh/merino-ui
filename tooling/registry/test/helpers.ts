import { buildRegistry } from "../src/build.js";
import { checkRegistry, PRO_NOTICE_HEADER } from "../src/check.js";
import type { Item } from "../src/load.js";
import {
  coverFile,
  manifestJsonSchema,
  manifestSchema,
  PRODUCT_KINDS,
  type Manifest,
} from "../src/schema.js";

/** A manifest shaped like the real status-dot item; tests override only what they probe. */
export function manifest(overrides: Partial<Manifest> = {}): Manifest {
  return manifestSchema.parse({
    id: "status-dot",
    title: "Status dot",
    description: "A small coloured dot with an accessible label.",
    tier: "free",
    kind: "component",
    category: "feedback",
    ...(PRODUCT_KINDS.includes(overrides.kind ?? "component") ? { buildsFor: [] } : {}),
    tags: ["status"],
    keywords: ["status indicator"],
    dependencies: [],
    registryDependencies: ["merino-ui-core"],
    files: [{ path: "status-dot.tsx" }],
    usage: "usage.tsx",
    whenToUse: ["Next to a name."],
    whenNotToUse: ["As the only message."],
    props: [],
    keyboard: [],
    accessibility: ["Renders role=img."],
    motion: "None.",
    responsive: "Fixed size.",
    notesForAI: ["Pass a label."],
    examples: [
      { title: "Plain", note: "The dot with a label.", demo: "plain.example.tsx" },
      { title: "Inline", note: "The dot beside a name.", demo: "inline.example.tsx" },
    ],
    related: ["merino-ui-core", "merino-ui-foundation"],
    ...overrides,
  });
}

const pascal = (id: string): string =>
  id.replace(/(^|-)(\w)/g, (_, __, c: string) => c.toUpperCase());

/** Source for an item; the export is named after the id so items never collide by accident. */
export const sourceFor = (id: string): string => `import { cn } from "@merino-ui/core";
export function ${pascal(id)}() { return cn("a"); }
`;

export const dotSource = sourceFor("status-dot");

export function item(overrides: Partial<Manifest> = {}, content?: string): Item {
  const m = manifest(overrides);
  content ??= sourceFor(m.id);
  const stem = (m.files[0]?.path ?? m.id).replace(/\.tsx?$/, "");
  const header = m.tier === "pro" ? `${PRO_NOTICE_HEADER}\n` : "";
  const cover = coverFile(m);
  return {
    manifest: m,
    dir: `/registry/${m.id}`,
    files: m.files.map((file) => ({ path: file.path, content })),
    usage: { path: m.usage, content: `import { X } from "./${m.id}";\n` },
    extra: [
      ...m.examples.map((example) => ({
        path: example.demo,
        content: `${header}import { X } from "./${stem}";\nexport function Example() { return "${m.id} ${example.demo}" + X; }\n`,
      })),
      ...(cover
        ? [
            {
              path: cover,
              content: `${header}export function Cover() { return "${m.id} cover"; }\n`,
            },
          ]
        : []),
    ],
  };
}

/** Stand-in for the shared-code item every free item lists as a registry dependency. */
export function coreItem(): Item {
  return {
    manifest: manifest({
      id: "merino-ui-core",
      kind: "foundation",
      category: "foundation",
      dependencies: [],
      registryDependencies: [],
      files: [{ path: "index.ts", target: "components/merino-ui/core/index.ts" }],
      examples: [],
      related: [],
    }),
    dir: "/registry/foundation/merino-ui-core",
    files: [{ path: "index.ts", content: "export const cn = (...a: string[]) => a.join(' ');\n" }],
    usage: {
      path: "usage.tsx",
      content: 'import { cn } from "@merino-ui/core";\nexport const x = cn;\n',
    },
  };
}

/** Stand-in for the foundation item that the helper items name as related. */
export function foundationItem(): Item {
  return {
    ...coreItem(),
    manifest: manifest({
      id: "merino-ui-foundation",
      kind: "foundation",
      category: "foundation",
      dependencies: [],
      registryDependencies: [],
      files: [{ path: "index.ts", target: "components/merino-ui/foundation/index.ts" }],
      examples: [],
      related: [],
    }),
    dir: "/registry/foundation/merino-ui-foundation",
    files: [{ path: "index.ts", content: "export const tokens = 1;\n" }],
    usage: {
      path: "usage.tsx",
      content: 'import { tokens } from "./index";\nexport const x = tokens;\n',
    },
  };
}

export const proContent = `${PRO_NOTICE_HEADER}\n${sourceFor("pro-thing")}`;

/** Runs the whole check against a freshly built, in-sync registry unless `disk` is overridden. */
export async function check(
  items: Item[],
  overrides: Partial<Parameters<typeof checkRegistry>[0]> = {},
) {
  const withCore = items.some((i) => i.manifest.id === "merino-ui-core")
    ? items
    : [...items, coreItem()];
  const all = withCore.some((i) => i.manifest.id === "merino-ui-foundation")
    ? withCore
    : [...withCore, foundationItem()];
  const built = buildRegistry(all);
  return checkRegistry({
    items: all,
    disk: { public: built.public, private: built.private },
    workspacePackages: new Set(["@merino-ui/core", "@merino-ui/tokens"]),
    schemaFile: `${JSON.stringify(manifestJsonSchema(), null, 2)}\n`,
    ...overrides,
  });
}
