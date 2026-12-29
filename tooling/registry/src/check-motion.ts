import { INSTALL_DIR } from "./config.js";
import { findMotionCssProblems } from "./lint-motion-css.js";
import { findRawMotion } from "./lint-motion.js";
import type { Item } from "./load.js";
import { targetOf } from "./build.js";

/** Folder, under the install folder, that every motion recipe's files land in. */
export const MOTION_INSTALL_DIR = `${INSTALL_DIR}/motion`;

/** Recipes that open or close space, so they may animate height; their manifest says so. */
export const LAYOUT_RECIPES: ReadonlySet<string> = new Set(["fold-open", "list-enter-leave"]);

/**
 * Rules for the `motion` kind: where recipes install, that every duration, easing and distance comes
 * from a motion token, which properties move, that both reduced-motion branches exist, and that every
 * `usedBy` id names an item. A recipe is a link to the items that use it, never a dependency of them.
 */
export function checkMotionItems(
  items: Item[],
  publicProIds: ReadonlySet<string> = new Set(),
): string[] {
  const errors: string[] = [];
  const byId = new Map(items.map((i) => [i.manifest.id, i]));
  const foundation = byId
    .get("merino-ui-foundation")
    ?.files.filter((f) => f.path.endsWith(".css"))
    .map((f) => f.content)
    .join("\n");
  const foundationTokens = new Set(
    [...(foundation ?? "").matchAll(/^\s*(--merino-[a-z0-9-]+):/gm)].map((m) => m[1]!),
  );
  for (const item of items) {
    const { manifest } = item;
    const id = manifest.id;
    if (manifest.kind !== "motion") {
      if (manifest.usedBy) errors.push(`${id}: usedBy belongs to motion items only`);
      continue;
    }
    for (const used of manifest.usedBy ?? []) {
      if (used === id) errors.push(`${id}: usedBy lists the item itself`);
      else if (!byId.has(used) && !publicProIds.has(used))
        errors.push(`${id}: usedBy item "${used}" is not in this registry`);
      else if (byId.get(used)?.manifest.kind === "motion")
        errors.push(`${id}: usedBy item "${used}" is a motion recipe, not something that uses one`);
    }
    const usedByIds = manifest.usedBy ?? [];
    for (const dup of new Set(usedByIds.filter((u, i) => usedByIds.indexOf(u) !== i)))
      errors.push(`${id}: usedBy lists "${dup}" twice`);

    if (!manifest.registryDependencies.includes("merino-ui-foundation"))
      errors.push(
        `${id}: registryDependencies must include merino-ui-foundation, which owns the motion tokens`,
      );
    for (const file of manifest.files) {
      if (!targetOf(file).startsWith(`${MOTION_INSTALL_DIR}/`))
        errors.push(`${id}/${file.path}: installs outside ${MOTION_INSTALL_DIR}/`);
    }
    if (!/reduced/i.test(manifest.motion))
      errors.push(`${id}: manifest motion must describe the reduced-motion behaviour`);

    if (!item.files.some((f) => f.path.endsWith(".css")))
      errors.push(`${id}: ships no stylesheet; a recipe is its CSS`);

    if (manifest.motionGroup === undefined) errors.push(`${id}: motionGroup is missing`);
    const timeline = manifest.timeline ?? [];
    if (timeline.length === 0) errors.push(`${id}: timeline lists no moving property`);
    const cssText = item.files
      .filter((f) => f.path.endsWith(".css"))
      .map((f) => f.content)
      .join("\n");
    for (const row of timeline) {
      for (const token of [row.token, row.delayToken]) {
        if (token === undefined) continue;
        if (foundationTokens.size > 0 && !foundationTokens.has(token))
          errors.push(`${id}: timeline token ${token} is not a foundation token`);
        else if (cssText && !cssText.includes(`var(${token}`))
          errors.push(`${id}: timeline token ${token} is not read by the recipe's stylesheet`);
      }
    }
    for (const file of item.files) {
      // The stylesheet check reads CSS timings itself, so running this on it too would report each twice.
      if (!file.path.endsWith(".css"))
        for (const v of findRawMotion(file.content))
          errors.push(`${id}/${file.path}:${v.line}: ${v.why} "${v.text}"; use a motion token`);
      if (!file.path.endsWith(".css")) continue;
      const mayAnimateLayout = LAYOUT_RECIPES.has(id);
      for (const problem of findMotionCssProblems(file.content, { mayAnimateLayout }))
        errors.push(`${id}/${file.path}: ${problem}`);
      if (
        mayAnimateLayout &&
        /grid-template-rows|height/.test(file.content) &&
        !/height/i.test(manifest.motion)
      )
        errors.push(`${id}: animates height, so manifest motion must say so`);
    }
  }
  return errors;
}
