import { buildRegistry, type Output } from "./build.js";
import { llmsTxt } from "./docs.js";
import { manifestFields } from "./schema.js";
import type { Item } from "./load.js";

/** The only public files that carry Pro metadata; a repository without Pro sources cannot rebuild them. */
const PRO_METADATA_FILES = new Set(["catalog.json", "llms.txt"]);

const PRO_ENTRY_KEYS = [
  "id",
  "title",
  "description",
  "tier",
  "kind",
  "category",
  "tags",
  "keywords",
  "dependencies",
  "registryDependencies",
  "install",
  "docs",
  "source",
].sort();

/** Ids of the Pro items a shipped catalog.json lists; empty when there is no catalog or it is unreadable. */
export function shippedProIds(shipped: Output | null): Set<string> {
  try {
    const catalog = JSON.parse(shipped?.get("catalog.json") ?? "") as { items?: CatalogEntry[] };
    return new Set(
      (catalog.items ?? [])
        .filter((e) => e.tier === "pro" && typeof e.id === "string")
        .map((e) => e.id),
    );
  } catch {
    return new Set();
  }
}

interface CatalogEntry {
  id: string;
  tier: string;
  [key: string]: unknown;
}

/** The public fields of a Pro entry, held to the manifest schema's own rules for each. */
const proFields = manifestFields
  .pick({
    id: true,
    title: true,
    description: true,
    tier: true,
    kind: true,
    category: true,
    tags: true,
    keywords: true,
  })
  .strip();

const isStrings = (value: unknown): boolean =>
  Array.isArray(value) && value.every((v) => typeof v === "string");

/** A Pro entry is public metadata only: typed fields, no address that installs or shows its source. */
function proEntryProblems(entry: CatalogEntry, freeIds: Set<string>): string[] {
  const keys = Object.keys(entry).sort();
  if (
    entry.tier !== "pro" ||
    typeof entry.id !== "string" ||
    freeIds.has(entry.id) ||
    JSON.stringify(keys) !== JSON.stringify(PRO_ENTRY_KEYS) ||
    !proFields.safeParse(entry).success ||
    !["dependencies", "registryDependencies"].every((key) => isStrings(entry[key]))
  ) {
    return [`catalog.json: entry ${String(entry.id)} is not valid Pro metadata`];
  }
  if (entry["install"] !== null || entry["docs"] !== null || entry["source"] !== null) {
    return [`catalog.json: Pro entry ${entry.id} carries an install, docs or source address`];
  }
  const prose = JSON.stringify([
    entry["title"],
    entry["description"],
    entry["tags"],
    entry["keywords"],
  ]);
  return /https?:\/\//i.test(prose)
    ? [`catalog.json: Pro entry ${entry.id} names an address in its text`]
    : [];
}

function proMetadataProblems(items: Item[], expected: Output, shipped: Output): string[] {
  const problems: string[] = [];
  try {
    const want = JSON.parse(expected.get("catalog.json") ?? "{}") as {
      name: string;
      baseUrl: string;
      items: CatalogEntry[];
    };
    const got = JSON.parse(shipped.get("catalog.json") ?? "{}") as typeof want;
    if (got.name !== want.name || typeof got.baseUrl !== "string" || !Array.isArray(got.items))
      problems.push("catalog.json: name or envelope is not what the build writes");
    if (JSON.stringify(Object.keys(got).sort()) !== JSON.stringify(Object.keys(want).sort()))
      problems.push("catalog.json: carries fields the build does not write");
    if (got.baseUrl !== want.baseUrl)
      problems.push("catalog.json: baseUrl differs from the release URL");
    const freeIds = new Set(want.items.map((entry) => entry.id));
    if (
      JSON.stringify(got.items.filter((entry) => entry.tier === "free")) !==
      JSON.stringify(want.items.filter((e) => e.tier === "free"))
    ) {
      problems.push(
        'catalog.json: free entries differ from their sources; run "pnpm registry:build"',
      );
    }
    const proEntries = got.items.filter((e) => e.tier !== "free");
    const ids = got.items.map((e) => e.id);
    for (const id of new Set(ids.filter((id, i) => ids.indexOf(id) !== i)))
      problems.push(`catalog.json: id ${String(id)} is listed more than once`);
    const entryProblems = proEntries.flatMap((entry) => proEntryProblems(entry, freeIds));
    problems.push(...entryProblems);
    if (entryProblems.length === 0) {
      // The whole file is rendered by the build's own renderer from the free items and the
      // catalog's Pro entries, so any extra or reworded line, in or out of the Pro section, fails.
      const stubs = proEntries.map((e) => ({ manifest: proFields.parse(e) }));
      const free = items.filter((item) => item.manifest.tier === "free");
      if (shipped.get("llms.txt") !== llmsTxt([...free, ...stubs], got.baseUrl)) {
        problems.push(
          'llms.txt: differs from its free sources and the catalog\'s Pro entries; run "pnpm registry:build"',
        );
      }
    }
  } catch {
    problems.push("catalog.json is not valid");
  }
  return problems;
}

/**
 * The shipped registry folder (what a site or agent installs from) against its sources, at the
 * release URL and version it declares itself. With Pro sources present everything must match
 * exactly; without them the Pro metadata is validated by shape instead.
 */
export function checkShipped(
  items: Item[],
  shipped: Output,
  expected?: { version?: string; baseUrl?: string },
): string[] {
  let baseUrl: string;
  let version: string;
  try {
    ({ version } = JSON.parse(shipped.get("version.json") ?? "") as { version: string });
    ({ baseUrl } = JSON.parse(shipped.get("catalog.json") ?? "") as { baseUrl: string });
    if (typeof version !== "string" || typeof baseUrl !== "string") throw new Error("shape");
  } catch {
    return ["version.json or catalog.json is missing or invalid"];
  }
  const problems: string[] = [];
  if (expected?.version !== undefined && version !== expected.version) {
    problems.push(`version.json says ${version} but the release is ${expected.version}`);
  }
  if (expected?.baseUrl !== undefined && baseUrl !== expected.baseUrl) {
    problems.push("catalog.json: baseUrl is not the registry URL chosen for this release");
  }
  const built = buildRegistry(items, { baseUrl, version }).public;
  const hasPro = items.some((item) => item.manifest.tier === "pro");
  const looseMetadata = !hasPro;
  for (const [file, content] of built) {
    if (looseMetadata && PRO_METADATA_FILES.has(file)) continue;
    const found = shipped.get(file);
    if (found === undefined) problems.push(`${file}: missing from the shipped registry`);
    else if (found !== content)
      problems.push(`${file}: differs from its source; run "pnpm registry:build"`);
  }
  for (const file of shipped.keys()) {
    if (!built.has(file)) problems.push(`${file}: shipped file has no source item`);
  }
  if (looseMetadata) problems.push(...proMetadataProblems(items, built, shipped));
  return problems;
}
