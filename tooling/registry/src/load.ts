import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import path from "node:path";
import { kindFolders, kinds, manifestSchema, type Manifest } from "./schema.js";

export interface SourceFile {
  /** Path as written in the manifest. */
  path: string;
  content: string;
}

export interface Item {
  manifest: Manifest;
  dir: string;
  files: SourceFile[];
  /** The manifest's usage example; shown in the docs, never installed. */
  usage: SourceFile;
  /** Files in the item folder that are not shipped: tests, demo, checklist. Paths are relative. */
  extra?: SourceFile[];
}

/** An example with the source of its demo file, in the order the manifest lists them. */
export function itemExamples(item: Item): { title: string; note: string; source: SourceFile }[] {
  return item.manifest.examples.flatMap((example) => {
    const source = item.extra?.find((file) => file.path === example.demo);
    return source ? [{ title: example.title, note: example.note, source }] : [];
  });
}

export interface LoadResult {
  items: Item[];
  errors: string[];
}

function listFiles(dir: string, base = ""): string[] {
  return readdirSync(path.join(dir, base)).flatMap((name) => {
    const rel = base ? `${base}/${name}` : name;
    return statSync(path.join(dir, rel)).isDirectory() ? listFiles(dir, rel) : [rel];
  });
}

/** Reads every registry/<kind>/<id>/manifest.json and its files. Problems are collected, not thrown. */
export function loadRegistry(registryDir: string): LoadResult {
  const repoRoot = path.resolve(registryDir, "..");
  const items: Item[] = [];
  const errors: string[] = [];

  for (const kind of kinds) {
    const kindDir = path.join(registryDir, kindFolders[kind]);
    if (!existsSync(kindDir)) continue;
    for (const entry of readdirSync(kindDir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const dir = path.join(kindDir, entry.name);
      const where = `${kindFolders[kind]}/${entry.name}`;
      const manifestPath = path.join(dir, "manifest.json");
      if (!existsSync(manifestPath)) {
        errors.push(`${where}: manifest.json is missing`);
        continue;
      }

      let raw: unknown;
      try {
        raw = JSON.parse(readFileSync(manifestPath, "utf8"));
      } catch (error) {
        errors.push(`${where}: manifest.json is not valid JSON (${(error as Error).message})`);
        continue;
      }
      const parsed = manifestSchema.safeParse(raw);
      if (!parsed.success) {
        for (const issue of parsed.error.issues) {
          errors.push(`${where}: manifest ${issue.path.join(".") || "(root)"}: ${issue.message}`);
        }
        continue;
      }
      const manifest = parsed.data;
      if (manifest.id !== entry.name)
        errors.push(`${where}: id "${manifest.id}" must equal the folder name`);
      if (manifest.kind !== kind) {
        errors.push(
          `${where}: kind "${manifest.kind}" does not belong in the ${kindFolders[kind]} folder`,
        );
      }

      const files: SourceFile[] = [];
      for (const file of manifest.files) {
        const full = path.resolve(dir, file.source ?? file.path);
        // A source may leave the item folder only to reach a workspace package of this repository.
        const allowedRoot = file.source ? path.join(repoRoot, "packages") : dir;
        if (!full.startsWith(allowedRoot + path.sep)) {
          errors.push(
            `${where}: file "${file.source ?? file.path}" leaves ${file.source ? "packages/" : "the item folder"}`,
          );
        } else if (!existsSync(full)) {
          errors.push(`${where}: file "${file.path}" does not exist`);
        } else {
          files.push({ path: file.path, content: readFileSync(full, "utf8") });
        }
      }
      const shipped = new Set([
        "manifest.json",
        ...manifest.files.filter((f) => !f.source).map((f) => path.normalize(f.path)),
      ]);
      const extra = listFiles(dir)
        .filter((rel) => !shipped.has(path.normalize(rel)))
        .map((rel) => ({ path: rel, content: readFileSync(path.join(dir, rel), "utf8") }));
      const usage = extra.find((file) => file.path === manifest.usage);
      if (!usage) {
        errors.push(`${where}: usage file "${manifest.usage}" does not exist`);
        continue;
      }
      for (const example of manifest.examples) {
        if (!extra.some((file) => file.path === example.demo)) {
          errors.push(`${where}: example demo "${example.demo}" does not exist or is shipped`);
        }
      }
      items.push({ manifest, dir, files, usage, extra });
    }
  }

  const seen = new Map<string, string>();
  for (const item of items) {
    const first = seen.get(item.manifest.id);
    if (first) errors.push(`duplicate id "${item.manifest.id}" in ${first} and ${item.dir}`);
    seen.set(item.manifest.id, item.dir);
  }
  items.sort((a, b) => a.manifest.id.localeCompare(b.manifest.id));
  return { items, errors };
}
