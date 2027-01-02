import { readdirSync, readFileSync } from "node:fs";
import { builtinModules } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  analyseSource,
  passesFunctions,
  type SourceAnalysis,
  isCode,
  packageNameOf,
} from "./analyse.js";
import { findRawColours, isStyleSource } from "./lint-colors.js";
import { checkWords } from "./lint-words.js";
import { buildRegistry, type Output } from "./build.js";
import type { Item } from "./load.js";
import { coverFile, manifestJsonSchema, MAX_EXAMPLES, MAX_RELATED } from "./schema.js";
import { CORE_ID, CORE_SPECIFIER } from "./config.js";
import { checkMotionItems } from "./check-motion.js";
import { resolveSettings } from "./settings.js";
import { parseSiblingImport, resolveSiblingFile } from "./siblings.js";

/** First line every file of a pro item must carry. Free files must never carry it. */
export const PRO_NOTICE_MARKER = "@merino-license: pro";
/** Where the Pro licence is published; the docs site serves it at /licence. */
export const PRO_LICENCE_URL = "https://merino-ui.com/licence";
export const PRO_NOTICE_HEADER = `// ${PRO_NOTICE_MARKER} - see ${PRO_LICENCE_URL}. Not covered by the MIT licence.`;

/** Packages every item may import without declaring them: the host app provides React. */
const PEER_PACKAGES = new Set(["react", "react-dom"]);

const NPM_NAME = /^(?:@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/;
const VERSION_RANGE = /^(?:[\^~<>=*]|\d|v\d)[\w.\-+*<>=^~|\s]*$/;

export function parseDependency(dep: string): { name: string; range: string | undefined } {
  const at = dep.lastIndexOf("@");
  if (at > 0) return { name: dep.slice(0, at), range: dep.slice(at + 1) };
  return { name: dep, range: undefined };
}

export interface CheckOptions {
  items: Item[];
  /** Built output as found on disk; null when it has not been built. */
  disk: { public: Output | null; private: Output | null };
  /** Names of this repo's own packages, which are published later and cannot be looked up yet. */
  workspacePackages: ReadonlySet<string>;
  /** Content of registry/manifest.schema.json, or null when missing. */
  schemaFile: string | null;
  /** Origin the registry output was built for; the default when absent. */
  baseUrl?: string;
  /** Release version the output was built for; absent when the build carries none. */
  version?: string;
  /**
   * Ids of Pro items the public catalog lists. A checkout without Pro sources cannot load them, yet
   * a free item may link to them; related ids are validated against these as well as the loaded items.
   */
  publicProIds?: ReadonlySet<string>;
  /** Looks a package up on npm. Only called for online checks. */
  npmExists?: (name: string) => Promise<boolean | "unreachable">;
}

function checkDependencies(items: Item[]): string[] {
  const errors: string[] = [];
  for (const { manifest } of items) {
    for (const dep of manifest.dependencies) {
      const { name, range } = parseDependency(dep);
      if (name.length > 214 || !NPM_NAME.test(name)) {
        errors.push(`${manifest.id}: dependency "${dep}" is not a valid npm package name`);
      } else if (builtinModules.includes(name) || name.startsWith("node:")) {
        errors.push(`${manifest.id}: dependency "${dep}" is a Node built-in, not an npm package`);
      } else if (name === CORE_SPECIFIER) {
        errors.push(
          `${manifest.id}: "${name}" is the workspace specifier, not an npm package; list "${CORE_ID}" in registryDependencies`,
        );
      } else if (PEER_PACKAGES.has(name)) {
        errors.push(
          `${manifest.id}: "${name}" is a peer dependency of the host app; do not list it`,
        );
      }
      if (range !== undefined && !VERSION_RANGE.test(range)) {
        errors.push(`${manifest.id}: dependency "${dep}" has an invalid version range`);
      }
    }
    const names = manifest.dependencies.map((d) => parseDependency(d).name);
    for (const name of new Set(names.filter((n, i) => names.indexOf(n) !== i))) {
      errors.push(`${manifest.id}: dependency "${name}" is listed twice`);
    }
  }
  return errors;
}

async function checkNpmNames(items: Item[], options: CheckOptions): Promise<string[]> {
  const errors: string[] = [];
  const lookup = options.npmExists;
  if (!lookup) return errors;
  const names = new Set(
    items.flatMap((i) => i.manifest.dependencies.map((d) => parseDependency(d).name)),
  );
  for (const name of [...names].sort()) {
    if (options.workspacePackages.has(name) || !NPM_NAME.test(name)) continue;
    const result = await lookup(name);
    if (result === false) errors.push(`dependency "${name}" does not exist on npm`);
    if (result === "unreachable") errors.push(`dependency "${name}" could not be looked up on npm`);
  }
  return errors;
}

function checkRegistryDependencies(items: Item[]): string[] {
  const errors: string[] = [];
  const byId = new Map(items.map((i) => [i.manifest.id, i]));
  for (const { manifest } of items) {
    for (const dep of manifest.registryDependencies) {
      if (/^https?:\/\//.test(dep)) continue;
      const target = byId.get(dep);
      if (!target) {
        errors.push(`${manifest.id}: registryDependency "${dep}" is not an item in this registry`);
      } else if (manifest.tier === "free" && target.manifest.tier === "pro") {
        errors.push(`${manifest.id}: free item depends on pro item "${dep}"`);
      }
    }
  }
  // Depth-first cycle search so an install can never loop.
  const state = new Map<string, "visiting" | "done">();
  const visit = (id: string, trail: string[]): void => {
    if (state.get(id) === "done") return;
    if (state.get(id) === "visiting") {
      errors.push(`registryDependencies form a cycle: ${[...trail, id].join(" -> ")}`);
      return;
    }
    state.set(id, "visiting");
    for (const dep of byId.get(id)?.manifest.registryDependencies ?? []) {
      if (byId.has(dep)) visit(dep, [...trail, id]);
    }
    state.set(id, "done");
  };
  for (const id of byId.keys()) visit(id, []);
  return errors;
}

function checkRawColours(items: Item[]): string[] {
  return items
    .filter((item) => item.manifest.kind !== "foundation")
    .flatMap((item) =>
      item.files
        .filter((file) => isStyleSource(file.path))
        .filter((file) => !item.manifest.artwork?.files.includes(file.path))
        .flatMap((file) =>
          findRawColours(file.content, file.path).map(
            (v) =>
              `${item.manifest.id}/${file.path}:${v.line}: raw colour (${v.why}) "${v.text}"; use a token`,
          ),
        ),
    );
}

function checkArtworkFiles(items: Item[]): string[] {
  return items.flatMap(({ manifest }) =>
    (
      [
        ["artwork", manifest.artwork?.files],
        ["sample data", manifest.sampleData],
      ] as const
    ).flatMap(([kind, names]) =>
      (names ?? [])
        .filter((name) => !manifest.files.some((file) => file.path === name))
        .map((name) => `${manifest.id}: ${kind} file "${name}" is not one of the item's files`),
    ),
  );
}

const usesClientApis = (content: string): boolean =>
  /\buse[A-Z]\w*\s*[(<]|\bcreateContext\s*[(<]/.test(content);

/** Next.js refuses one that a server file imports directly, even if every screen reaches it through a client file. */
const definesClassComponent = (content: string): boolean =>
  /\bextends\s+(?:React\.)?(?:Pure)?Component\b/.test(content);

/** A directive must precede every statement; comments before it are allowed. */
const hasClientDirective = (content: string): boolean =>
  /^(?:\s*(?:\/\/[^\n]*|\/\*[\s\S]*?\*\/))*\s*["']use client["']/.test(content);

const RESOLVE_SUFFIXES = ["", ".ts", ".tsx", ".js", ".jsx", "/index.ts", "/index.tsx"];

/** A Pro file starts with the licence notice; a free one never carries it. */
function checkLicenceHeader(
  tier: Item["manifest"]["tier"],
  where: string,
  content: string,
  noun: string,
): string[] {
  const header = content.split("\n", 1)[0] ?? "";
  if (tier === "pro" && !header.includes(PRO_NOTICE_MARKER))
    return [`${where}: pro ${noun} must start with the licence notice header`];
  if (tier === "free" && content.includes(PRO_NOTICE_MARKER))
    return [`${where}: free ${noun} carries the pro licence notice`];
  return [];
}

/**
 * The rules every shipped source file follows, a library file or an example alike: the licence
 * header of its tier, a client directive where it uses hooks, and imports that resolve to the item's
 * own files, a registry dependency, the core or a declared package. An example is not installed, so
 * it may import an item that is not a registry dependency; its page names that item.
 */
function checkShippedSource(
  item: Item,
  byId: ReadonlyMap<string, Item>,
  file: { path: string; content: string },
  noun: "file" | "example" | "play file",
): { errors: string[]; analysis: SourceAnalysis | null } {
  const errors: string[] = [];
  const { manifest } = item;
  const where = `${manifest.id}/${file.path}`;
  const declared = new Set(manifest.dependencies.map((d) => parseDependency(d).name));
  const listed = new Set(manifest.files.map((f) => path.posix.normalize(f.path)));
  errors.push(...checkLicenceHeader(manifest.tier, where, file.content, noun));
  if (!isCode(file.path)) return { errors, analysis: null };

  if (usesClientApis(file.content) && !hasClientDirective(file.content))
    errors.push(
      `${where}: uses hooks or context but lacks a "use client" directive, which Next.js App Router needs`,
    );

  if (definesClassComponent(file.content) && !hasClientDirective(file.content))
    errors.push(
      `${where}: defines a class component but lacks a "use client" directive, which Next.js App Router needs`,
    );

  const analysis = analyseSource(file.path, file.content);
  for (const specifier of analysis.imports) {
    if (specifier.startsWith(".")) {
      const base = path.posix.join(path.posix.dirname(file.path), specifier);
      const found = RESOLVE_SUFFIXES.some((suffix) =>
        listed.has(path.posix.normalize(base + suffix)),
      );
      const sibling = found ? undefined : parseSiblingImport(file.path, specifier);
      if (sibling) {
        const target = byId.get(sibling.id);
        if (noun === "file" && !manifest.registryDependencies.includes(sibling.id)) {
          errors.push(
            `${where}: imports "${specifier}" but registryDependencies lacks "${sibling.id}"`,
          );
        } else if (
          !target ||
          !resolveSiblingFile(sibling.rest, new Set(target.manifest.files.map((f) => f.path)))
        ) {
          errors.push(`${where}: import "${specifier}" is not a file of item "${sibling.id}"`);
        } else if (noun !== "file" && manifest.tier === "free" && target.manifest.tier === "pro") {
          errors.push(`${where}: free ${noun} imports pro item "${sibling.id}"`);
        }
      } else if (!found) {
        errors.push(`${where}: import "${specifier}" is not one of the item's files`);
      }
    } else if (specifier === CORE_SPECIFIER) {
      if (!manifest.registryDependencies.includes(CORE_ID))
        errors.push(
          `${where}: imports "${CORE_SPECIFIER}" but registryDependencies lacks "${CORE_ID}"`,
        );
    } else if (!specifier.startsWith("node:")) {
      const name = packageNameOf(specifier);
      if (!PEER_PACKAGES.has(name) && !declared.has(name))
        errors.push(`${where}: imports "${name}" but it is not in dependencies`);
    }
  }
  return { errors, analysis };
}

function checkSources(items: Item[]): string[] {
  const errors: string[] = [];
  const byId = new Map(items.map((i) => [i.manifest.id, i]));
  const exportOwners = new Map<string, string>();

  for (const item of items) {
    const { manifest } = item;
    for (const file of item.files) {
      const checked = checkShippedSource(item, byId, file, "file");
      errors.push(...checked.errors);
      for (const name of checked.analysis?.exports ?? []) {
        const owner = exportOwners.get(name);
        if (owner && owner !== manifest.id) {
          errors.push(`export name "${name}" is exported by both ${owner} and ${manifest.id}`);
        } else {
          exportOwners.set(name, manifest.id);
        }
      }
    }
  }
  return errors;
}

/**
 * An install brings only what the item's own files import. The foundation's items are exempt because
 * they carry tokens and shared code, and a motion recipe because it lists the items that use it.
 */
function checkUnusedDependencies(items: Item[]): string[] {
  const byId = new Map(items.map((i) => [i.manifest.id, i]));
  return items.flatMap(({ manifest, files }) => {
    if (manifest.kind === "foundation" || manifest.kind === "motion") return [];
    const imported = new Set(
      files
        .filter((file) => isCode(file.path))
        .flatMap((file) =>
          analyseSource(file.path, file.content).imports.map(
            (specifier) => parseSiblingImport(file.path, specifier)?.id,
          ),
        ),
    );
    return manifest.registryDependencies
      .filter((dep) => {
        const target = byId.get(dep);
        return target && target.manifest.kind !== "foundation" && !imported.has(dep);
      })
      .map(
        (dep) =>
          `${manifest.id}: registryDependencies lists "${dep}", which none of its files imports; an example's items are named on its page, not installed`,
      );
  });
}

/** Fewest examples and related items every item lists except foundation items, which are not shown on component pages. */
export const MIN_EXAMPLES = 2;
export const MIN_RELATED = 2;

/**
 * Examples and related links. An example is a demo file the docs print and render: it follows the
 * licence rule of its item, and may import the item's own files, other registry items (free ones only
 * in a free item) and declared packages. A related id is a link, so it may name any item, a Pro one
 * included. Neither adds an install dependency.
 */
function checkExamples(items: Item[], publicProIds: ReadonlySet<string> = new Set()): string[] {
  const errors: string[] = [];
  const byId = new Map(items.map((i) => [i.manifest.id, i]));
  for (const item of items) {
    const { manifest } = item;
    const id = manifest.id;
    if (manifest.kind === "foundation") continue;
    const most = MAX_EXAMPLES[manifest.kind];
    if (manifest.examples.length < MIN_EXAMPLES || manifest.examples.length > most)
      errors.push(
        `${id}: lists ${manifest.examples.length} examples; a ${manifest.kind} needs ${MIN_EXAMPLES} to ${most}`,
      );
    if (manifest.related.length < MIN_RELATED || manifest.related.length > MAX_RELATED)
      errors.push(
        `${id}: lists ${manifest.related.length} related items; needs ${MIN_RELATED} to ${MAX_RELATED}`,
      );
    for (const rel of manifest.related) {
      if (rel === id) errors.push(`${id}: related lists the item itself`);
      else if (!byId.has(rel) && !publicProIds.has(rel))
        errors.push(`${id}: related item "${rel}" is not in this registry`);
    }
    for (const dup of new Set(manifest.related.filter((r, i) => manifest.related.indexOf(r) !== i)))
      errors.push(`${id}: related lists "${dup}" twice`);
    const titles = manifest.examples.map((e) => e.title);
    const demos = manifest.examples.map((e) => e.demo);
    for (const dup of new Set(titles.filter((t, i) => titles.indexOf(t) !== i)))
      errors.push(`${id}: two examples are titled "${dup}"`);
    for (const dup of new Set(demos.filter((d, i) => demos.indexOf(d) !== i)))
      errors.push(`${id}: two examples use the demo "${dup}"`);

    for (const example of manifest.examples) {
      const file = item.extra?.find((f) => f.path === example.demo);
      if (!file) continue;
      const checked = checkShippedSource(item, byId, file, "example");
      errors.push(...checked.errors);
      const where = `${id}/${example.demo}`;
      if (!checked.analysis?.exports.includes("Example"))
        errors.push(`${where}: must export a component named Example`);
      if (passesFunctions(file.path, file.content) && !hasClientDirective(file.content))
        errors.push(
          `${where}: passes a function to a component but lacks a "use client" directive, which Next.js App Router needs`,
        );
    }
  }
  return errors;
}

/**
 * Cover scenes: every item with a tile has one, under the licence rule of its tier. A free item's
 * scene is part of the public repository, where no Pro item exists to import from.
 */
function checkCovers(items: Item[]): string[] {
  const errors: string[] = [];
  const byId = new Map(items.map((i) => [i.manifest.id, i]));
  for (const { manifest, extra } of items) {
    const cover = coverFile(manifest);
    if (!cover) continue;
    const file = extra?.find((f) => f.path === cover);
    if (!file) {
      errors.push(`${manifest.id}: has no ${cover}, the scene its overview tile shows`);
      continue;
    }
    const where = `${manifest.id}/${cover}`;
    errors.push(...checkLicenceHeader(manifest.tier, where, file.content, "cover"));
    const analysis = analyseSource(file.path, file.content);
    if (!analysis.exports.includes("Cover"))
      errors.push(`${where}: must export a component named Cover`);
    if (manifest.tier === "pro") continue;
    for (const specifier of analysis.imports) {
      const sibling = parseSiblingImport(file.path, specifier);
      if (sibling && byId.get(sibling.id)?.manifest.tier === "pro")
        errors.push(`${where}: free cover imports pro item "${sibling.id}"`);
    }
  }
  return errors;
}

/**
 * The settings panel: every setting names a real prop and value, and a component with settings has
 * the play file that draws them. A play file follows the rules of an example and is never shipped.
 */
function checkSettings(items: Item[]): string[] {
  const errors: string[] = [];
  const byId = new Map(items.map((i) => [i.manifest.id, i]));
  for (const item of items) {
    const { manifest } = item;
    for (const file of manifest.files)
      if (/\.play\.tsx$/.test(file.path) || /\.play\.tsx$/.test(file.source ?? ""))
        errors.push(`${manifest.id}: ${file.path} is a play file, which is never shipped`);
    errors.push(...resolveSettings(manifest).errors);
    const play = item.extra?.find((f) => f.path === `${manifest.id}.play.tsx`);
    if (manifest.settings && manifest.kind !== "component")
      errors.push(`${manifest.id}: only a component lists settings`);
    if (!play) {
      if (manifest.settings)
        errors.push(`${manifest.id}: lists settings but has no ${manifest.id}.play.tsx`);
      continue;
    }
    const checked = checkShippedSource(item, byId, play, "play file");
    errors.push(...checked.errors);
    if (!checked.analysis?.exports.includes("Play"))
      errors.push(`${manifest.id}/${play.path}: must export a component named Play`);
    if (passesFunctions(play.path, play.content) && !hasClientDirective(play.content))
      errors.push(
        `${manifest.id}/${play.path}: passes a function to a component but lacks a "use client" directive, which Next.js App Router needs`,
      );
  }
  return errors;
}

const MIN_LEAK_LINE = 24;

const trimmedLines = (content: string): Set<string> =>
  new Set(
    content
      .split("\n")
      .map((line) => line.trim())
      .filter((l) => l.length >= MIN_LEAK_LINE),
  );

/** Lines without logic: an import, its last line or a re-export names a module; a cover's width is one number, and the
 * lines that open its drawing's settings are fixed. */
const PLAIN_LINE =
  /^(?:import\b|export\b[^=(]*\bfrom\b|\} from "|export const coverWidth = \d+;$|export const drawingPart = .*;$|export function Drawing\(\) \{$|["']use client["'];?$)/;

const SHARED_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "shared-lines");

/**
 * Lines that are plain boilerplate in free and Pro files alike (shared class strings, prop
 * documentation, test idioms), one JSON file per free item in `shared-lines/` (`_unowned.json` for
 * lines no free item repeats now). The files are named after free items only, since a Pro item's
 * name must not reach the public output. They are read as one set: nothing is inferred from how
 * often a line occurs or which file carries it, so a leaked line cannot exempt itself.
 */
export const SHARED_LINES: readonly string[] = readdirSync(SHARED_DIR)
  .filter((file) => file.endsWith(".json"))
  .sort()
  .flatMap((file) => JSON.parse(readFileSync(path.join(SHARED_DIR, file), "utf8")) as string[]);

/**
 * Distinctive lines of every Pro file (source, usage example, tests and demos): long enough to be
 * unlikely by chance and neither a module import nor a reviewed shared line. A Pro line copied into
 * any free file, foundation items included, is a fingerprint.
 */
export function proSourceLines(
  items: Item[],
  shared: readonly string[] = SHARED_LINES,
): { label: string; line: string }[] {
  const exempt = new Set(shared.map((line) => line.trim()));
  return items
    .filter((i) => i.manifest.tier === "pro")
    .flatMap((item) =>
      [...item.files, item.usage, ...(item.extra ?? [])].flatMap((source) =>
        [...trimmedLines(source.content)]
          .filter(
            (line) =>
              !exempt.has(line) && !PLAIN_LINE.test(line) && !line.includes(PRO_NOTICE_MARKER),
          )
          .map((line) => ({ label: `${item.manifest.id}/${source.path}`, line })),
      ),
    );
}

/**
 * Pro source must never reach a public output: no file at a Pro item's path, no licence marker,
 * and no distinctive line of a Pro file. Lines a free file also contains are shared boilerplate.
 */
export function findProLeaks(items: Item[], publicOutput: Output): string[] {
  const errors: string[] = [];
  const pro = items.filter((i) => i.manifest.tier === "pro");
  if (pro.length === 0) return errors;
  const shipped = [...publicOutput].map(([file, content]) => ({ file, content }));

  for (const { file, content } of shipped) {
    if (file.startsWith("r/pro/")) errors.push(`public output ${file}: pro items are never public`);
    for (const { manifest } of pro) {
      if (file.split("/").some((part) => part.replace(/\.[^.]+$/, "") === manifest.id)) {
        errors.push(`public output ${file}: path belongs to pro item "${manifest.id}"`);
      }
    }
    if (content.includes(PRO_NOTICE_MARKER)) {
      errors.push(`public output ${file}: carries the pro licence notice`);
    }
  }
  for (const { label, line } of proSourceLines(items)) {
    const escaped = JSON.stringify(line).slice(1, -1);
    const hit = shipped.find((s) => s.content.includes(line) || s.content.includes(escaped));
    if (hit) {
      errors.push(`public output ${hit.file}: contains a distinctive line of pro file ${label}`);
    }
  }
  return errors;
}

function diffOutput(label: string, expected: Output, actual: Output | null): string[] {
  if (actual === null) return [`${label}: not built; run "pnpm registry:build"`];
  const errors: string[] = [];
  for (const [file, content] of expected) {
    const found = actual.get(file);
    if (found === undefined) errors.push(`${label}/${file}: missing from the build`);
    else if (found !== content)
      errors.push(`${label}/${file}: differs from its source; run "pnpm registry:build"`);
  }
  for (const file of actual.keys()) {
    if (!expected.has(file)) errors.push(`${label}/${file}: built file has no source item`);
  }
  return errors;
}

/** Runs every registry rule and returns human-readable problems; empty means the registry is sound. */
export async function checkRegistry(options: CheckOptions): Promise<string[]> {
  const { items } = options;
  const built = buildRegistry(items, {
    ...(options.baseUrl ? { baseUrl: options.baseUrl } : {}),
    ...(options.version ? { version: options.version } : {}),
  });
  const expectedSchema = `${JSON.stringify(manifestJsonSchema(), null, 2)}\n`;
  return [
    ...checkDependencies(items),
    ...(await checkNpmNames(items, options)),
    ...checkRegistryDependencies(items),
    ...checkUnusedDependencies(items),
    ...checkSources(items),
    ...checkExamples(items, options.publicProIds),
    ...checkCovers(items),
    ...checkSettings(items),
    ...checkRawColours(items),
    ...checkArtworkFiles(items),
    ...checkWords(items),
    ...checkMotionItems(items, options.publicProIds),
    ...findProLeaks(items, built.public),
    ...diffOutput("dist/registry/public", built.public, options.disk.public),
    ...diffOutput("dist/registry/private", built.private, options.disk.private),
    ...(options.schemaFile === expectedSchema
      ? []
      : ['registry/manifest.schema.json is missing or stale; run "pnpm registry:schema"']),
  ];
}
