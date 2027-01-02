/**
 * The brand colour rule: any colour becomes a theme that reads (WCAG 2.2 AA, every pair, light and
 * dark), with the button in the colour itself.
 */
import { describe, expect, it } from "vitest";
import { brandTheme, brandRule } from "../src/brand.js";
import { parseColor, wcagRatio } from "../src/color.js";
import { pairs } from "../src/contrast.js";
import { accentPresets } from "../src/scales.js";
import { buildThemeCss } from "../src/theme.js";

const ratio = (a: string, b: string) => wcagRatio(parseColor(a)!.srgb, parseColor(b)!.srgb);
const hex = (channels: number[]) =>
  `#${channels.map((v) => v.toString(16).padStart(2, "0")).join("")}`;

const levels = Array.from({ length: 18 }, (_, i) => i * 15);

describe("a theme from any brand colour", () => {
  // A test per red level gives each eighteenth of the 5,832 colours a time limit of its own. All of
  // them in one test run past the limit when other work shares the processor.
  it.each(levels)("passes all 54 pairs in light and dark at red %i, every green and blue", (r) => {
    const failures: string[] = [];
    let checked = 0;
    const sunk: string[] = [];
    const flatShades: string[] = [];
    for (const g of levels) {
      for (const b of levels) {
        const color = hex([r, g, b]);
        const { pairs: results, roles } = brandTheme({ accent: color });
        const shadesOn = (mode: "light" | "dark") =>
          ["accent", "accent-hover", "accent-active"].map((role) => roles[mode][role]!);
        const shades = shadesOn("dark");
        // #15171a is the dark card.
        if (shades.some((shade) => ratio(shade, "#15171a") < 2)) sunk.push(color);
        for (const mode of ["light", "dark"] as const) {
          const [rest, hover, pressed] = shadesOn(mode) as [string, string, string];
          if (ratio(rest, hover) < 1.1 || ratio(hover, pressed) < 1.1) {
            flatShades.push(`${color} ${mode}`);
          }
        }
        for (const result of results) {
          checked += 1;
          if (!result.pass) {
            failures.push(`${color} ${result.theme} ${result.pair.fg}/${result.pair.bg}`);
          }
        }
      }
    }
    expect(failures).toEqual([]);
    // On dark the button stands 2:1 against the card at rest, on hover and pressed, and each step
    // of the three can be seen, on light too.
    expect(sunk).toEqual([]);
    expect(flatShades).toEqual([]);
    expect(pairs).toHaveLength(54);
    // 324 colours, 54 pairs, two themes.
    expect(checked).toBe(34_992);
  });

  it.each([
    ["#2f5d50", "white"],
    ["#1e3a5f", "white"],
    ["#e2001a", "white"],
    ["#ffe14d", "near-black"],
    ["#ffffff", "near-black"],
  ])("keeps %s on the main button, with a %s label", (color, label) => {
    const theme = brandTheme({ accent: color });
    expect(theme.roles.light["accent"]).toBe(color);
    expect(theme.fill).toBe(color);
    expect(theme.label).toBe(label);
  });

  it("moves a grey that no label reads on to the nearest lightness that one does", () => {
    const theme = brandTheme({ accent: "#7a7a7a" });
    expect(theme.color).toBe("#7a7a7a");
    expect(theme.fill).toBe("#7b7b7b");
    expect(theme.roles.light["accent"]).toBe("#7b7b7b");
    expect(theme.label).toBe("near-black");
  });

  it("gives links, the focus ring and marks the colour itself when every pair of theirs passes", () => {
    const { light } = brandTheme({ accent: "#2f5d50" }).roles;
    expect(light["accent-text"]).toBe("#2f5d50");
    expect(light["ring"]).toBe("#2f5d50");
    expect(light["track-on"]).toBe("#2f5d50");
  });

  it("keeps links, focus ring and marks readable on Merino's own step when the colour cannot", () => {
    const { light } = brandTheme({ accent: "#ffe14d" }).roles;
    for (const role of ["accent-text", "ring", "track-on"]) {
      expect(light[role], role).not.toBe("#ffe14d");
    }
    expect(ratio(light["accent-text"]!, "#ffffff")).toBeGreaterThanOrEqual(4.5);
  });

  it("lifts a button too dark for the dark card until it stands 2:1 against it", () => {
    const { light, dark } = brandTheme({ accent: "#1e3a5f" }).roles;
    expect(light["accent"]).toBe("#1e3a5f");
    expect(dark["accent"]).toBe("#2f4b71");
  });

  it("hovers and presses lighter on dark where a darker step would sink into the card", () => {
    const navy = brandTheme({ accent: "#1e3a5f" }).roles.dark;
    expect(navy["accent-hover"]).toBe("#3f5c83");
    expect(navy["accent-active"]).toBe("#4d6b93");
    const forest = brandTheme({ accent: "#2f5d50" }).roles.dark;
    expect(forest["accent-hover"]).toBe("#416e61");
    expect(forest["accent-active"]).toBe("#4f7d6f");
    // No full step fits this violet, so both take a short one and stay apart.
    const violet = brandTheme({ accent: "#7c3aed" }).roles.dark;
    expect(violet["accent-hover"]).toBe("#742ee2");
    expect(violet["accent-active"]).toBe("#6919d4");
  });

  it("treats near-black as ink, which turns near white on dark as Default does", () => {
    const theme = brandTheme({ accent: "#000000" });
    expect(theme.roles.light["accent"]).toBe("#000000");
    expect(theme.roles.dark["accent"]).toBe("#f7fafd");
    expect(theme.roles.dark["accent-fg"]).toBe("#0e1012");
    expect(theme.designMd).toContain("The label is white on light and near-black on dark.");
  });

  it("changes a black button visibly on hover and again when pressed", () => {
    const { light } = brandTheme({ accent: "#000000" }).roles;
    // 1.2:1 is about the step Default's ink takes from neutral 950 to 800.
    expect(ratio(light["accent-hover"]!, "#000000")).toBeGreaterThan(1.2);
    expect(ratio(light["accent-active"]!, light["accent-hover"]!)).toBeGreaterThan(1.1);
  });

  it("changes a button of nearly black blue visibly on hover and again when pressed", () => {
    const { light } = brandTheme({ accent: "#00000f" }).roles;
    expect(light["accent"]).toBe("#00000f");
    expect(ratio(light["accent-hover"]!, "#00000f")).toBeGreaterThan(1.1);
    expect(ratio(light["accent-active"]!, light["accent-hover"]!)).toBeGreaterThan(1.1);
  });

  it("edges a pale button on light and no other", () => {
    expect(brandTheme({ accent: "#ffe14d" }).roles.light["button-primary-shadow"]).toMatch(
      /^inset 0 0 0 1px #/,
    );
    expect(brandTheme({ accent: "#ffe14d" }).roles.dark["button-primary-shadow"]).toBeUndefined();
    expect(brandTheme({ accent: "#2f5d50" }).css).not.toContain("button-primary-shadow");
    expect(buildThemeCss({ accentColor: "#2f5d50" }).css).not.toContain("button-primary-shadow");
  });

  it("notes a colour close to Delete's red, in the result and in DESIGN.md, without blocking", () => {
    const near = brandTheme({ accent: "#e2001a" });
    expect(near.nearDelete).toBe(true);
    expect(near.designMd).toContain("the brand is close to its red");
    expect(buildThemeCss({ accentColor: "#e2001a" }).warnings).toEqual([]);
    const far = brandTheme({ accent: "#2f5d50" });
    expect(far.nearDelete).toBe(false);
    expect(far.designMd).not.toContain("close to its red");
  });

  it("gives Default and the nine accents the label their hand-set kind gives", () => {
    for (const [name, { kind }] of Object.entries(accentPresets)) {
      const fill = brandTheme({ accent: name }).color;
      expect(brandRule(fill).kind, name).toBe(kind);
    }
  });

  it("leaves a named accent exactly as the foundation draws it", () => {
    const theme = brandTheme({ accent: "glacier" });
    expect(theme.css).toContain("--merino-preset-light-accent: var(--merino-accent-400);");
    expect(theme.css).toContain("--merino-preset-light-track-on: var(--merino-accent-500);");
    expect(theme.css).not.toMatch(/: #[\da-f]{6};/);
    expect(theme.label).toBe("near-black");
  });

  it("writes the same theme as the theme file built from the same colour, corners and spacing", () => {
    for (const color of ["#2f5d50", "#ffe14d", "#000000"]) {
      const taken = brandTheme({ accent: color, radius: 14, density: "standard" }).css;
      const built = buildThemeCss({ accentColor: color, radius: 14, density: "standard" }).css;
      const rules = (css: string) => css.slice(css.indexOf("*/") + 2);
      expect(rules(taken)).toBe(rules(built));
    }
  });

  it("heads the CSS file with its link and the count of passing pairs", () => {
    expect(brandTheme({ accent: "#2F5D50", radius: 14, density: "standard" }).css).toMatch(
      /^\/\* Merino UI theme\. Import it after merino-ui\.css\.\n {3}Change it: https:\/\/merino-ui\.com\/brand\?accent=2f5d50&radius=14&density=standard\n {3}108 of 108 colour pairs pass WCAG 2\.2 AA, light and dark\. \*\/\n/,
    );
  });

  it("links to the brand page, leaving out the default corners, spacing and theme", () => {
    expect(brandTheme({ accent: "#2f5d50", radius: 10, density: "compact" }).link).toBe(
      "https://merino-ui.com/brand?accent=2f5d50",
    );
    expect(brandTheme({ accent: "#abc", radius: 0, theme: "dark" }).link).toBe(
      "https://merino-ui.com/brand?accent=aabbcc&radius=0&theme=dark",
    );
    expect(brandTheme({ accent: "jade" }, { site: "http://localhost:3000" }).link).toBe(
      "http://localhost:3000/brand?accent=jade",
    );
  });

  it("reads a code from a link, which has no #, as the same colour", () => {
    expect(brandTheme({ accent: "2f5d50" }).color).toBe("#2f5d50");
  });

  it("describes the drawn theme in DESIGN.md", () => {
    const md = brandTheme({ accent: "#1e3a5f", radius: 10, density: "standard" }).designMd;
    expect(md).toContain('  primary: "#1e3a5f"\n');
    expect(md).toContain('  primary-dark: "#2f4b71"\n');
    expect(md).toContain("fontFamily: Instrument Sans\n");
    expect(md).toContain("control: 10px\n  card: 15px\n");
    expect(md).toContain("control-height: 38px\n  card-padding: 20px\n");
    expect(md).toContain("The label is white on this colour.");
  });

  it("refuses what is not a colour, and corners or spacing out of range", () => {
    for (const accent of ["#2f5d5", "teal", "rgb(0 0 0)", "#12345678"]) {
      expect(() => brandTheme({ accent }), accent).toThrow(/is not a hex colour/);
    }
    expect(() => brandTheme({ accent: "jade", radius: 25 })).toThrow(/Corners/);
    expect(() => brandTheme({ accent: "jade", radius: 1.5 })).toThrow(/Corners/);
    expect(() => brandTheme({ accent: "jade", density: "airy" as "compact" })).toThrow(/density/);
  });

  // Intent: the theme maker lists every checked pair with its two colours.
  it("gives every pair's colours as they are drawn, alpha laid over the card", () => {
    const { pairs, colors } = brandTheme({ accent: "#2f5d50" });
    for (const { pair, theme } of pairs) {
      expect(colors[theme][pair.fg], pair.fg).toMatch(/^#[0-9a-f]{6}$/);
      expect(colors[theme][pair.bg], pair.bg).toMatch(/^#[0-9a-f]{6}$/);
    }
    expect(colors.light["accent"]).toBe("#2f5d50");
  });
});
