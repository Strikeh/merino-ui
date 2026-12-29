import path from "node:path";
import { kindFolders } from "./schema.js";

const SUFFIXES = ["", ".ts", ".tsx", ".js", ".jsx", "/index.ts", "/index.tsx"];

export interface SiblingImport {
  /** Id of the item whose folder the import points into. */
  id: string;
  /** Path inside that item's folder, as written (no extension resolved). */
  rest: string;
}

const KIND_FOLDERS: ReadonlySet<string> = new Set(Object.values(kindFolders));

/**
 * A relative import that leaves the item's own folder. Within one kind folder it reads
 * `../table/table`: the first segment after `..` is the item id. A block or screen reaches a
 * component of another kind folder with `../../components/table/table`, naming the folder first.
 * Returns undefined for an import that stays inside the item or climbs higher.
 */
export function parseSiblingImport(fromFile: string, specifier: string): SiblingImport | undefined {
  if (!specifier.startsWith("../")) return undefined;
  const joined = path.posix.normalize(path.posix.join(path.posix.dirname(fromFile), specifier));
  const parts = joined.split("/");
  if (
    parts[0] === ".." &&
    parts[1] === ".." &&
    KIND_FOLDERS.has(parts[2] ?? "") &&
    parts.length >= 5 &&
    !parts.slice(2).includes("..")
  )
    return { id: parts[3] ?? "", rest: parts.slice(4).join("/") };
  if (parts[0] !== ".." || parts.length < 3 || parts.slice(1).includes("..")) return undefined;
  return { id: parts[1] ?? "", rest: parts.slice(2).join("/") };
}

/** The file path (as listed in a manifest) a sibling import resolves to, or undefined. */
export function resolveSiblingFile(
  rest: string,
  listed: ReadonlySet<string>,
): { file: string; suffix: string } | undefined {
  for (const suffix of SUFFIXES) {
    const file = path.posix.normalize(rest + suffix);
    if (listed.has(file)) return { file, suffix };
  }
  return undefined;
}
