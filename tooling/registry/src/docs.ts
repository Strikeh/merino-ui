import path from "node:path";
import { DOCS_PAGES } from "./docs-pages.js";
import { GUIDE_PAGES } from "./guide-pages.js";
import { INSTALL_DIR, PRODUCT_NAME, REGISTRY_NAME } from "./config.js";
import type { Output } from "./build.js";
import { exampleNeeds } from "./example-needs.js";
import { itemExamples, type Item } from "./load.js";
import { usageForDocs } from "./rewrite.js";
import { kinds, type Kind } from "./schema.js";

const kindHeadings: Record<Kind, string> = {
  foundation: "Foundation",
  component: "Components",
  block: "Blocks",
  screen: "Screens",
  template: "Templates",
  motion: "Motion recipes",
};

const CLI = "npx shadcn@latest add";

/** Where an item's markdown page is served: the docs site answers /<id>/markdown. */
export const markdownUrl = (baseUrl: string, id: string): string => `${baseUrl}/${id}/markdown`;

const cell = (value: string): string => value.replaceAll("|", "\\|").replaceAll("\n", " ");
const bullets = (lines: string[]): string => lines.map((line) => `- ${line}`).join("\n");

/** Collapsed so a long union type never breaks a table row. */
const tick = (value: string): string => `\`${value.replaceAll("`", "'")}\``;

function namespaceSnippet(baseUrl: string): string {
  return `"registries": { "@${REGISTRY_NAME}": "${baseUrl}/r/{name}.json" }`;
}

/** Map from a file stem to its install path, so usage examples can name real import paths. */
export function installedStems(items: Item[]): Map<string, string> {
  const stems = new Map<string, string>();
  for (const { manifest } of items) {
    for (const file of manifest.files) {
      if (!/\.(?:tsx?|css)$/.test(file.path)) continue;
      const target = file.target ?? `${INSTALL_DIR}/${file.path}`;
      // A stylesheet keeps its extension: its stem would clash with the component of the same name.
      const inside = path.posix.relative(INSTALL_DIR, target).replace(/\.tsx?$/, "");
      stems.set(path.posix.basename(inside), inside.replace(/\/index$/, ""));
    }
  }
  return stems;
}

/** Files with a "~/" target go to the project root (an agent skill's dot folder), not to INSTALL_DIR. */
function filesLandLine(files: Item["manifest"]["files"]): string {
  const rooted = files.filter((f) => f.target?.startsWith("~/"));
  if (rooted.length === 0) {
    return `Files land in \`${INSTALL_DIR}/\` (under \`src/\` when the project has one) and import each other by relative paths, so no tsconfig change is needed.`;
  }
  const dirs = rooted.map((f) => path.posix.dirname((f.target as string).slice(2)));
  const roots = [...new Set(dirs)].filter(
    (dir) => !dirs.some((other) => dir.startsWith(`${other}/`)),
  );
  const named = roots.map((root) => `\`${root}/\``).join(" and ");
  return `Files land in ${named} at the project root, not in \`${INSTALL_DIR}/\`.`;
}

/** What a related link needs of its target. */
export type Linkable = Pick<Item["manifest"], "id" | "title" | "tier" | "registryDependencies">;

/**
 * A free target is linked to its page; any other id is named alone. A page must read the same
 * whether or not the Pro sources are present (the public repository builds without them), so a Pro
 * target is never described by anything the Pro sources would supply.
 */
function relatedLines(related: string[], baseUrl: string, known: ReadonlyMap<string, Linkable>) {
  return related.map((id) => {
    const target = known.get(id);
    return target?.tier === "free"
      ? `- [${target.title}](${markdownUrl(baseUrl, id)}) (\`${id}\`)`
      : `- \`${id}\``;
  });
}

/** The items a usage file or an example needs beside its own, with the one command that adds them. */
function needsLines(needs: string[]): string[] {
  if (needs.length === 0) return [];
  const names = needs.map((id) => `\`${id}\``).join(", ");
  const command = `${CLI} ${needs.map((id) => `@${REGISTRY_NAME}/${id}`).join(" ")}`;
  return [`Also needs ${names}: \`${command}\`.`, ""];
}

export function itemMarkdown(
  item: Item,
  baseUrl: string,
  stems: Map<string, string>,
  known: ReadonlyMap<string, Linkable> = new Map(),
): string {
  const { manifest: m } = item;
  const id = m.id;
  const url = `${baseUrl}/r/${id}.json`;
  const lang = item.usage.path.endsWith(".css")
    ? "css"
    : item.usage.path.endsWith(".sh")
      ? "sh"
      : "tsx";
  const examples = itemExamples(item);
  const hasDefaults = m.props.some((p) => p.default !== undefined);
  const lines: string[] = [
    `# ${m.title}`,
    "",
    `> ${m.description}`,
    "",
    `Item \`${id}\`, kind ${m.kind}, category \`${m.category}\`, free (MIT).`,
    "",
    "## When to use",
    "",
    bullets(m.whenToUse),
    "",
    "## When not to use",
    "",
    bullets(m.whenNotToUse),
    "",
    ...(m.artwork
      ? [
          "## Artwork rules",
          "",
          m.artwork.note,
          "",
          ...m.artwork.owners.flatMap((owner) => [
            `### ${owner.name}`,
            "",
            bullets(owner.rules),
            "",
            `The owner's rules: <${owner.url}>`,
            "",
          ]),
        ]
      : []),
    "## Install",
    "",
    "```sh",
    `${CLI} @${REGISTRY_NAME}/${id}`,
    "```",
    "",
    `The \`@${REGISTRY_NAME}\` namespace needs this entry in \`components.json\`:`,
    "",
    "```json",
    namespaceSnippet(baseUrl),
    "```",
    "",
    "Without the namespace, install from the item's URL:",
    "",
    "```sh",
    `${CLI} ${url}`,
    "```",
    "",
    filesLandLine(m.files) +
      (m.registryDependencies.length > 0
        ? ` Also installed once, if missing: ${m.registryDependencies.map((d) => `\`${d}\``).join(", ")}.`
        : "") +
      (m.dependencies.length > 0
        ? ` npm packages: ${m.dependencies.map((d) => `\`${d}\``).join(", ")}.`
        : ""),
    ...(m.postInstall ? ["", m.postInstall] : []),
    "",
    "## Usage",
    "",
    ...needsLines(exampleNeeds(m, item.usage, known)),
    `\`\`\`${lang}`,
    usageForDocs(item.usage.content, stems).trimEnd(),
    "```",
    "",
    ...(examples.length > 0
      ? [
          "## Examples",
          "",
          ...examples.flatMap((e) => [
            `### ${e.title}`,
            "",
            e.note,
            "",
            ...needsLines(exampleNeeds(m, e.source, known)),
            "```tsx",
            usageForDocs(e.source.content, stems).trimEnd(),
            "```",
            "",
          ]),
        ]
      : []),
    "## API",
    "",
    m.props.length === 0
      ? "No props."
      : [
          hasDefaults ? "| Name | Type | Default | Notes |" : "| Name | Type | Notes |",
          hasDefaults ? "| --- | --- | --- | --- |" : "| --- | --- | --- |",
          ...m.props.map(
            (p) =>
              `| ${tick(p.name)} | ${p.type ? tick(cell(p.type)) : ""} | ${
                hasDefaults ? `${p.default ? tick(cell(p.default)) : ""} | ` : ""
              }${cell(p.notes)} |`,
          ),
        ].join("\n"),
    "",
    "## Keyboard",
    "",
    m.keyboard.length === 0
      ? "Not interactive: no keyboard behaviour."
      : [
          "| Keys | Action |",
          "| --- | --- |",
          ...m.keyboard.map((k) => `| ${cell(k.keys)} | ${cell(k.action)} |`),
        ].join("\n"),
    "",
    "## Accessibility",
    "",
    bullets(m.accessibility),
    "",
    "## Motion",
    "",
    m.motion,
    "",
    "## Responsive",
    "",
    m.responsive,
    "",
    "## Notes for AI",
    "",
    bullets(m.notesForAI),
    "",
    ...(m.related.length > 0
      ? [
          "## Related",
          "",
          "Links to read next; none of them is installed with this item.",
          "",
          ...relatedLines(m.related, baseUrl, known),
          "",
        ]
      : []),
    ...(m.usedBy?.length
      ? [
          "## Used by",
          "",
          "Items whose own motion follows this recipe. A link only: the recipe is not part of their install.",
          "",
          ...relatedLines(m.usedBy, baseUrl, known),
          "",
        ]
      : []),
  ];
  return lines.join("\n");
}

/** What a listing page needs of an item; a catalog entry of a Pro item has no more than this. */
export type Listed = {
  manifest: Pick<Item["manifest"], "id" | "kind" | "tier" | "title" | "description"> &
    Partial<Pick<Item["manifest"], "category" | "examples" | "related" | "props">>;
};
const free = <T extends Listed>(items: T[]): T[] => items.filter((i) => i.manifest.tier === "free");
const order = <T extends Listed>(items: T[]): T[] =>
  [...items].sort(
    (a, b) =>
      kinds.indexOf(a.manifest.kind) - kinds.indexOf(b.manifest.kind) ||
      a.manifest.id.localeCompare(b.manifest.id),
  );

function intro(baseUrl: string): string[] {
  return [
    `# ${PRODUCT_NAME}`,
    "",
    "> A React component library with a free MIT set and paid Pro items. Components use Base UI, Tailwind v4 and design tokens, and install with the shadcn CLI.",
    "",
    `Install an item with \`${CLI} @${REGISTRY_NAME}/<item>\` after adding \`${namespaceSnippet(baseUrl)}\` to \`components.json\`, or with \`${CLI} <item-url>\`. The foundation and shared code install once, in \`${INSTALL_DIR}/\`.`,
    "",
  ];
}

export function llmsTxt(items: Listed[], baseUrl: string): string {
  const lines = intro(baseUrl);
  // AI items form one section whatever their kind, after Screens and before Motion.
  const [ai, rest] = [true, false].map((wanted) =>
    order(free(items)).filter((i) => (i.manifest.category === "ai") === wanted),
  );
  const sections = kinds.flatMap((kind) => {
    const section = {
      heading: kindHeadings[kind],
      kind: kind as Kind | undefined,
      own: rest!.filter((i) => i.manifest.kind === kind),
    };
    return kind === "motion" ? [{ heading: "AI", kind: undefined, own: ai! }, section] : [section];
  });
  for (const { heading, kind, own } of sections) {
    if (own.length === 0) continue;
    lines.push(`## ${heading}`, "");
    if (kind === "motion")
      lines.push(
        `${own.length} free motion recipes. Each installs one stylesheet (and a small hook or component where it needs one) into \`${INSTALL_DIR}/motion/\`; they read the foundation's motion tokens.`,
        "",
      );
    for (const { manifest: m } of own) {
      lines.push(`- [${m.title}](${markdownUrl(baseUrl, m.id)}): ${m.description}`);
      if (m.examples?.length)
        lines.push(`  - Examples: ${m.examples.map((e) => `${e.title} (${e.note})`).join("; ")}`);
      const defaults = [
        ...new Set(
          (m.props ?? [])
            .filter((p) => p.default !== undefined)
            .map((p) => `${p.name}=${p.default}`),
        ),
      ];
      if (defaults.length > 0) lines.push(`  - Defaults: ${defaults.join("; ")}`);
      if (m.related?.length) lines.push(`  - Related: ${m.related.join(", ")}`);
    }
    lines.push("");
  }
  const pro = order(items.filter((i) => i.manifest.tier === "pro"));
  if (pro.length > 0) {
    lines.push("## Pro", "", "Listed in the catalog only; the source needs a Pro licence.", "");
    for (const { manifest: m } of pro) lines.push(`- ${m.title}: ${m.description}`);
    lines.push("");
  }
  lines.push("## Guides", "");
  for (const page of GUIDE_PAGES)
    lines.push(`- [${page.title}](${baseUrl}/guides/${page.slug}.md): ${page.description}`);
  lines.push("", "## Docs", "");
  for (const page of DOCS_PAGES)
    lines.push(`- [${page.title}](${baseUrl}/docs/${page.slug}/markdown): ${page.description}`);
  lines.push(
    "",
    "## Optional",
    "",
    `- [Catalog](${baseUrl}/catalog.json): every item's metadata`,
    `- [Full documentation](${baseUrl}/llms-full.txt): every free item's page in one file`,
    `- [Roadmap](${baseUrl}/roadmap): what is planned and being built, what shipped, and a place to vote or suggest an idea`,
    `- [Articles](${baseUrl}/articles.txt): guides, blog articles and comparisons with other libraries that name a source and a checked date for every fact`,
    "",
  );
  return lines.join("\n");
}

export function llmsSmallTxt(items: Item[], baseUrl: string): string {
  const lines = intro(baseUrl);
  for (const { manifest: m } of order(free(items))) {
    lines.push(
      `- ${m.id} (${m.kind}): ${m.description} Install: ${CLI} @${REGISTRY_NAME}/${m.id}${
        m.related.length > 0 ? ` Related: ${m.related.join(", ")}.` : ""
      }`,
    );
  }
  lines.push("");
  return lines.join("\n");
}

export function llmsFullTxt(items: Item[], baseUrl: string, stems: Map<string, string>): string {
  const parts = [intro(baseUrl).join("\n")];
  const known = knownItems(items);
  for (const item of order(free(items))) parts.push(itemMarkdown(item, baseUrl, stems, known));
  return parts.join("\n---\n\n");
}

/** Metadata for every item. Pro entries carry no guidance, files or install command. */
export function catalogJson(items: Item[], baseUrl: string): string {
  const entries = order(items).map((item) => {
    const m = item.manifest;
    const base = {
      id: m.id,
      title: m.title,
      description: m.description,
      tier: m.tier,
      kind: m.kind,
      category: m.category,
      tags: m.tags,
      keywords: m.keywords,
      dependencies: m.dependencies,
      registryDependencies: m.registryDependencies,
    };
    return m.tier === "free"
      ? {
          ...base,
          install: {
            namespaced: `${CLI} @${REGISTRY_NAME}/${m.id}`,
            url: `${CLI} ${baseUrl}/r/${m.id}.json`,
          },
          examples: m.examples.map(({ title, note }) => ({ title, note })),
          related: m.related,
          ...(m.usedBy?.length ? { usedBy: m.usedBy } : {}),
          docs: markdownUrl(baseUrl, m.id),
          source: `${baseUrl}/r/${m.id}.json`,
        }
      : { ...base, install: null, docs: null, source: null };
  });
  const counts = Object.fromEntries(
    kinds.map((kind) => [kind, items.filter((i) => i.manifest.kind === kind).length]),
  );
  return `${JSON.stringify({ name: REGISTRY_NAME, baseUrl, counts, items: entries }, null, 2)}\n`;
}

const knownItems = (items: Item[]): Map<string, Linkable> =>
  new Map(items.map((i) => [i.manifest.id, i.manifest]));

/** Every AI-readable file of the public output. */
export function buildDocs(items: Item[], baseUrl: string): Output {
  const out: Output = new Map();
  const stems = installedStems(items);
  const known = knownItems(items);
  for (const item of free(items)) {
    out.set(`docs/${item.manifest.id}.md`, itemMarkdown(item, baseUrl, stems, known));
  }
  out.set("llms.txt", llmsTxt(items, baseUrl));
  out.set("llms-small.txt", llmsSmallTxt(items, baseUrl));
  out.set("llms-full.txt", llmsFullTxt(items, baseUrl, stems));
  out.set("catalog.json", catalogJson(items, baseUrl));
  return out;
}
