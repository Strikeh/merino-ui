import { describe, expect, it } from "vitest";
import { generateTailwindCss, generateTokensCss, themeDeclarations } from "../src/css.js";
import { accentPresets } from "../src/scales.js";
import { semanticColorNames } from "../src/semantic.js";

const css = generateTokensCss();
const FOUNDATION = "../../../registry/foundation/merino-ui-foundation";
const ACCENTED = "[data-accent],\n[data-theme] [data-accent],\n[data-theme][data-accent]";

/** The text of the first rule whose selector list is exactly `selector`. */
function rule(source: string, selector: string): string {
  const start = source.indexOf(`${selector} {`);
  if (start < 0) throw new Error(`no rule for ${selector}`);
  return source.slice(start, source.indexOf("\n}", start));
}

describe("generated foundation CSS (the snapshot is the file components install)", () => {
  it("matches the committed foundation file", async () => {
    await expect(css).toMatchFileSnapshot(`${FOUNDATION}/merino-ui.css`);
  });

  it("matches the committed Tailwind mapping", async () => {
    await expect(generateTailwindCss()).toMatchFileSnapshot(`${FOUNDATION}/merino-ui-tailwind.css`);
  });

  it("defines every semantic role in both the light and the dark block", () => {
    const light = rule(css, ':root,\n[data-theme="light"]');
    const dark = rule(css, '[data-theme="dark"]');
    for (const token of semanticColorNames) {
      expect(light, `light ${token}`).toContain(`--merino-${token}:`);
      expect(dark, `dark ${token}`).toContain(`--merino-${token}:`);
    }
  });

  it("makes dark follow the system only while no data-theme is set", () => {
    expect(css).toContain(
      "@media (prefers-color-scheme: dark) {\n  :root:not([data-theme]) {\n    color-scheme: dark;",
    );
  });

  it("offers every accent preset as its own scale and roles, and nothing else", () => {
    for (const name of Object.keys(accentPresets)) {
      const block = rule(css, `[data-accent="${name}"]`);
      expect(block).toContain("--merino-accent-600:");
      for (const token of ["accent", "accent-fg", "ring", "track-on", "thumb-on"]) {
        expect(block, `${name} ${token}`).toContain(`--merino-preset-light-${token}:`);
        expect(block, `${name} ${token}`).toContain(`--merino-preset-dark-${token}:`);
      }
      expect(block).not.toContain("--merino-surface:");
    }
  });

  it("redefines the tokens that read the accent wherever data-accent sits", () => {
    const block = rule(css, ACCENTED);
    for (const token of ["accent", "ring", "track-on"]) {
      expect(block).toContain(
        `--merino-${token}: var(--merino-on-light, var(--merino-preset-light-${token})) var(--merino-on-dark, var(--merino-preset-dark-${token}));`,
      );
    }
    expect(block).toContain("--merino-button-primary-bg:");
    expect(block).toContain("--merino-focus-ring:");
  });

  // A theme block that wrote the neutral roles itself would turn a data-theme element inside an
  // accented subtree back to Default.
  it("has the theme blocks read the accent in force, not one of their own", () => {
    expect(rule(css, ':root,\n[data-theme="light"]')).toContain(
      "--merino-accent: var(--merino-preset-light-accent);",
    );
    expect(rule(css, '[data-theme="dark"]')).toContain(
      "--merino-accent: var(--merino-preset-dark-accent);",
    );
  });

  // What a browser makes of these switches in nested themes is in apps/playground/e2e/theme.spec.ts.
  it("switches an accent to the roles of the theme set on or above it", () => {
    expect(css).toContain(
      '[data-theme="dark"] {\n  --merino-on-light: ;\n  --merino-on-dark: initial;\n}',
    );
    expect(css).toContain(
      ':root,\n[data-theme="light"] {\n  --merino-on-light: initial;\n  --merino-on-dark: ;\n}',
    );
    expect(rule(css, '[data-accent="cobalt"]')).toContain(
      "--merino-preset-dark-accent: var(--merino-accent-700);",
    );
  });

  it("is neutral without data-accent: ink on light, near white on dark", () => {
    const root = rule(css, ":root");
    expect(root).toContain("--merino-preset-light-accent: var(--merino-neutral-950);");
    expect(root).toContain("--merino-preset-dark-accent: var(--merino-neutral-50);");
  });

  it("derives every radius slot from the base value for data-radius", () => {
    const block = rule(css, '[data-radius="12"]');
    expect(block).toContain("--merino-radius-md: 12px;");
    expect(block).toContain("--merino-radius-card: 18px;");
    expect(block).toContain("--merino-radius-overlay: 23px;");
  });

  // Intent: the request for a smaller corner on menus, about 12 px, however round the rest is.
  it.each([
    ["0", "0px", "0px"],
    ["2", "3px", "2px"],
    ["7", "10px", "6px"],
    ["14", "12px", "8px"],
    ["24", "12px", "8px"],
  ])("keeps a menu's corner small at data-radius %s", (radius, panel, row) => {
    const block = rule(css, `[data-radius="${radius}"]`);
    expect(block).toContain(`--merino-radius-menu: ${panel};`);
    expect(block).toContain(`--merino-radius-menu-item: ${row};`);
  });

  it("ships the chosen default: radius 10, compact controls and 14 px body text", () => {
    const root = rule(css, ":root");
    expect(root).toContain("--merino-radius-md: 10px;");
    expect(root).toContain("--merino-control-h-md: 32px;");
    expect(root).toContain("--merino-text-base: 14px;");
    expect(root).toContain("--merino-accent-600: oklch(");
  });

  it("removes transforms and blur when motion is reduced, by preference or by attribute", () => {
    const attribute = rule(css, '[data-motion="reduced"]');
    for (const line of [
      "--merino-press-scale: 1;",
      "--merino-enter-y: 0px;",
      "--merino-enter-scale: 1;",
      "--merino-spring-toggle: 0ms linear;",
    ]) {
      expect(attribute).toContain(line);
    }
    expect(css).toContain(
      "@media (prefers-reduced-motion: reduce) {\n  :root:not([data-motion]) {",
    );
  });

  it("shows the focus ring on :focus-visible for every slot", () => {
    expect(css).toContain(
      "[data-slot]:focus-visible {\n  outline: none;\n  box-shadow: var(--merino-focus-ring);",
    );
    expect(css).toContain(
      '[data-slot="field"]:focus-visible {\n  border-color: var(--merino-ring);\n  background-color: transparent;\n  box-shadow: var(--merino-focus-ring-field);',
    );
  });

  it("uses another prefix when asked, everywhere", () => {
    const other = generateTokensCss({ prefix: "acme" });
    expect(other).toContain("--acme-accent-600:");
    expect(other).not.toContain("--merino-");
  });

  it("marks exactly the tokens that read the accent", () => {
    const names = themeDeclarations("light")
      .filter((d) => d.accent)
      .map((d) => d.name);
    expect(names).toEqual(
      expect.arrayContaining([
        "accent",
        "accent-text",
        "ring",
        "track-on",
        "focus-ring",
        "focus-ring-field",
        "button-primary-bg",
      ]),
    );
    expect(names).not.toContain("surface");
    expect(names).not.toContain("dialog-shadow");
  });
});
