import { existsSync, readdirSync } from "node:fs";
import path from "node:path";

/** Baseline names such as "button/light-360", read from the playground's snapshot folder. */
export function readBaselines(root: string): Set<string> {
  const dir = path.join(root, "apps", "playground", "e2e", "__snapshots__");
  const names = new Set<string>();
  if (!existsSync(dir)) return names;
  for (const id of readdirSync(dir, { withFileTypes: true })) {
    if (!id.isDirectory()) continue;
    for (const file of readdirSync(path.join(dir, id.name))) {
      if (file.endsWith(".png")) names.add(`${id.name}/${file.slice(0, -4)}`);
    }
  }
  return names;
}
