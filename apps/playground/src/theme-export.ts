/**
 * The theme a person copies: the foundation's six switches (docs/tokens.md) as attributes of the
 * root `<html>` element. The playground's Your theme panel and the docs site's Theme page both copy
 * this, so the two can never hand out different text for the same look.
 */
export interface ThemeExportView {
  theme: "system" | "light" | "dark";
  accent: string;
  /** Base radius in px, 0 to 24. */
  radius: string | number;
  density: string;
  motion: "system" | "reduced" | "full";
  feel: "calm" | "crisp" | "lively";
}

/** The foundation's defaults: a default sets no attribute, so the copied tag stays as short as it can be. */
export const themeDefaults = {
  theme: "system",
  accent: "neutral",
  radius: "10",
  density: "compact",
  motion: "system",
  feel: "calm",
} as const;

/** Every switch in the order the foundation documents them, with whether it is at its default. */
export function themeAttributes(
  view: ThemeExportView,
): Array<[name: string, value: string, isDefault: boolean]> {
  const radius = String(view.radius);
  return [
    ["data-theme", view.theme, view.theme === themeDefaults.theme],
    ["data-accent", view.accent, view.accent === themeDefaults.accent],
    ["data-radius", radius, radius === themeDefaults.radius],
    ["data-density", view.density, view.density === themeDefaults.density],
    ["data-motion", view.motion, view.motion === themeDefaults.motion],
    ["data-motion-feel", view.feel, view.feel === themeDefaults.feel],
  ];
}

/** The `<html>` tag that sets only the switches away from their defaults. */
export function themeSnippet(view: ThemeExportView): string {
  const set = themeAttributes(view)
    .filter(([, , isDefault]) => !isDefault)
    .map(([name, value]) => `${name}="${value}"`);
  return set.length === 0 ? "<html>" : `<html ${set.join(" ")}>`;
}
