import { analyseSource } from "./analyse.js";
import type { SourceFile } from "./load.js";
import type { Manifest } from "./schema.js";
import { parseSiblingImport } from "./siblings.js";

/**
 * Ids of the items a usage file or an example imports that installing `item` does not bring, in
 * import order. Both are shown and never installed, so the page names these beside the code: listing
 * them as registry dependencies would add them to every install of the item, and two items whose
 * examples show each other would form a cycle.
 */
export function exampleNeeds(
  item: Pick<Manifest, "id" | "registryDependencies">,
  example: SourceFile,
  known: ReadonlyMap<string, Pick<Manifest, "registryDependencies">>,
): string[] {
  const installed = new Set([item.id]);
  const queue = [...item.registryDependencies];
  for (let id = queue.pop(); id !== undefined; id = queue.pop()) {
    if (installed.has(id)) continue;
    installed.add(id);
    queue.push(...(known.get(id)?.registryDependencies ?? []));
  }
  const imported = analyseSource(example.path, example.content).imports.flatMap(
    (specifier) => parseSiblingImport(example.path, specifier)?.id ?? [],
  );
  return [...new Set(imported)].filter((id) => !installed.has(id));
}
