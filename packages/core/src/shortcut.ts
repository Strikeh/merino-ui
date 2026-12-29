/** The keys of a shortcut written as one string, "Mod K" or "Mod+K", or given one by one. */
export function shortcutKeys(shortcut: string | readonly string[]): string[] {
  if (typeof shortcut !== "string") return [...shortcut];
  // A plus parts two keys only right after a word, so "Mod +" and "Mod++" keep the plus key.
  return shortcut
    .trim()
    .split(/\s+|\b\+(?=\S)/)
    .filter(Boolean);
}

// The names the aria-keyshortcuts attribute takes for modifier keys.
const ariaNames: Record<string, string> = {
  ctrl: "Control",
  control: "Control",
  alt: "Alt",
  option: "Alt",
  shift: "Shift",
};

/**
 * The aria-keyshortcuts value of a shortcut. "Mod" gives both forms, "Control+K Meta+K", because a
 * server cannot tell which keyboard reads the page.
 */
export function ariaKeyShortcuts(shortcut: string | readonly string[]): string {
  const keys = shortcutKeys(shortcut);
  const written = (mod: string) =>
    keys
      .map((key) => (key.toLowerCase() === "mod" ? mod : (ariaNames[key.toLowerCase()] ?? key)))
      .join("+");
  const [windows, mac] = [written("Control"), written("Meta")];
  return windows === mac ? windows : `${windows} ${mac}`;
}

/**
 * An inline script for a page a server renders. It marks <html> with data-platform="mac" on an Apple
 * device before the first paint, so Kbd never shows Ctrl there first. A value the server set stays.
 */
export const platformScript = `(function(d){if(!d.platform&&/Mac|iPhone|iPad|iPod/.test(navigator.platform||navigator.userAgent))d.platform="mac"})(document.documentElement.dataset);`;
