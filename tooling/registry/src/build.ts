import path from "node:path";
import { CORE_ID, DEFAULT_BASE_URL, INSTALL_DIR, REGISTRY_NAME } from "./config.js";
import { buildDocs } from "./docs.js";
import type { Item } from "./load.js";
import { rewriteCoreImports, rewriteSiblingImports } from "./rewrite.js";
import { parseSiblingImport, resolveSiblingFile } from "./siblings.js";
import { kindRegistryTypes } from "./schema.js";
import { isCode } from "./analyse.js";

export { REGISTRY_NAME };
const SHADCN_SCHEMA = "https://ui.shadcn.com/schema/registry.json";
const SHADCN_ITEM_SCHEMA = "https://ui.shadcn.com/schema/registry-item.json";

/** Output path (relative to an output root) -> file content. */
export type Output = Map<string, string>;

export interface BuiltRegistry {
  /** Free items and their AI-readable docs. Safe to publish. */
  public: Output;
  /** Pro items: registry.json and r/<id>.json. Never published; served behind a token. */
  private: Output;
}

export interface BuildOptions {
  /** Origin the registry is served from, without a trailing slash. */
  baseUrl?: string;
  /** Release version; written to version.json so the registry and the repository agree on it. */
  version?: string;
}

const json = (value: unknown): string => `${JSON.stringify(value, null, 2)}\n`;

/** Where a file lands in the consumer's project. */
export const targetOf = (file: Item["manifest"]["files"][number]): string =>
  file.target ?? `${INSTALL_DIR}/${file.path}`;

/** URL an item is served from; Pro items live under /r/pro/ behind a token. */
export function itemUrl(baseUrl: string, item: Item): string {
  return `${baseUrl}/r/${item.manifest.tier === "pro" ? "pro/" : ""}${item.manifest.id}.json`;
}

function itemJson(item: Item, all: Item[], baseUrl: string) {
  const { manifest } = item;
  const byId = new Map(all.map((i) => [i.manifest.id, i]));
  const core = byId.get(CORE_ID);
  const coreFile = core?.manifest.files.find((f) => f.path === "index.ts");
  const coreDir = coreFile ? path.posix.dirname(targetOf(coreFile)) : `${INSTALL_DIR}/core`;
  const defaultType = kindRegistryTypes[manifest.kind];
  return {
    $schema: SHADCN_ITEM_SCHEMA,
    name: manifest.id,
    type: manifest.registryType ?? defaultType,
    title: manifest.title,
    description: manifest.description,
    dependencies: manifest.dependencies,
    registryDependencies: manifest.registryDependencies.map((dep) => {
      const target = byId.get(dep);
      if (!target) return dep;
      // The documented Pro registry entry sends the token only for `@name/item` references, never
      // for an absolute URL, so a Pro item names its Pro dependencies in that form.
      if (manifest.tier === "pro" && target.manifest.tier === "pro")
        return `@${REGISTRY_NAME}-pro/${target.manifest.id}`;
      return itemUrl(baseUrl, target);
    }),
    files: manifest.files.map((file) => {
      const target = targetOf(file);
      const raw = item.files.find((f) => f.path === file.path)?.content ?? "";
      const resolveSibling = (specifier: string) => {
        const sibling = parseSiblingImport(file.path, specifier);
        const other = sibling && byId.get(sibling.id);
        if (!sibling || !other) return undefined;
        const found = resolveSiblingFile(
          sibling.rest,
          new Set(other.manifest.files.map((f) => f.path)),
        );
        const listed = found && other.manifest.files.find((f) => f.path === found.file);
        return found && listed ? { target: targetOf(listed), suffix: found.suffix } : undefined;
      };
      const content = isCode(file.path)
        ? rewriteSiblingImports(
            file.path,
            rewriteCoreImports(file.path, raw, target, coreDir),
            target,
            resolveSibling,
          )
        : file.path.endsWith(".md")
          ? // Agent instructions name the site in full, so they follow the address it is built for.
            raw.replaceAll(DEFAULT_BASE_URL, baseUrl)
          : raw;
      return {
        path: `${manifest.id}/${file.path}`,
        type: file.type ?? defaultType,
        target,
        content,
      };
    }),
    categories: [manifest.category],
    ...(manifest.postInstall ? { docs: manifest.postInstall } : {}),
    meta: {
      tier: manifest.tier,
      kind: manifest.kind,
      tags: manifest.tags,
      keywords: manifest.keywords,
    },
  };
}

function indexEntry(built: ReturnType<typeof itemJson>) {
  const { $schema: _schema, files, ...rest } = built;
  return { ...rest, files: files.map(({ content: _content, ...file }) => file) };
}

/** Pure: sources in, files out. The check script rebuilds with this and compares to disk. */
export function buildRegistry(items: Item[], options: BuildOptions = {}): BuiltRegistry {
  const baseUrl = (options.baseUrl ?? DEFAULT_BASE_URL).replace(/\/+$/, "");
  const out: BuiltRegistry = { public: new Map(), private: new Map() };
  for (const tier of ["free", "pro"] as const) {
    const target = tier === "free" ? out.public : out.private;
    const own = items
      .filter((item) => item.manifest.tier === tier)
      .map((item) => itemJson(item, items, baseUrl));
    target.set(
      "registry.json",
      json({
        $schema: SHADCN_SCHEMA,
        name: REGISTRY_NAME,
        // shadcn refuses to search or list a catalog without it.
        homepage: baseUrl,
        items: own.map(indexEntry),
      }),
    );
    for (const built of own) target.set(`r/${built.name}.json`, json(built));
  }
  for (const [file, content] of buildDocs(items, baseUrl)) out.public.set(file, content);
  if (options.version) {
    out.public.set("version.json", json({ name: REGISTRY_NAME, version: options.version }));
  }
  return out;
}
