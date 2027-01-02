import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { buildThemeCss, themeJsonSchema } from "../src/theme.js";

const sample: unknown = JSON.parse(
  readFileSync(new URL("./fixtures/sample-theme.json", import.meta.url), "utf8"),
);

describe("theme JSON to CSS (customisation: any semantic token can be overridden)", () => {
  it("turns the sample theme into the committed CSS", async () => {
    await expect(buildThemeCss(sample).css).toMatchFileSnapshot("./__snapshots__/sample-theme.css");
  });

  it("builds the accent scale for the hue and applies it unless an element sets data-accent", () => {
    const { css } = buildThemeCss({ accentHue: 150 });
    expect(css).toContain(":root:not([data-accent]) {\n  --merino-accent-50:");
    expect(css).toMatch(/--merino-accent-600: oklch\([\d.]+ [\d.]+ 150\);/);
  });

  it("writes the roles of the accent's kind beside its scale", () => {
    const { css } = buildThemeCss({ accent: "glacier" });
    expect(css).toContain("--merino-preset-light-accent: var(--merino-accent-400);");
    expect(css).toContain("--merino-preset-light-accent-fg: var(--merino-neutral-1000);");
  });

  it("keeps a named accent's kind for a custom hue, and is deep for one without", () => {
    expect(buildThemeCss({ accent: "glacier", accentHue: 90 }).css).toContain(
      "--merino-preset-light-accent: var(--merino-accent-400);",
    );
    for (const input of [{ accentHue: 90 }, { accent: "neutral", accentHue: 90 }]) {
      expect(buildThemeCss(input).css).toContain(
        "--merino-preset-light-accent: var(--merino-accent-600);",
      );
    }
  });

  it("builds a brand theme from accentColor, the button in that colour", () => {
    const { css, warnings } = buildThemeCss({ accentColor: "#1E3A5F" });
    expect(css).toContain("--merino-preset-light-accent: #1e3a5f;");
    expect(css).toContain("--merino-preset-dark-accent: #2f4b71;");
    expect(warnings).toEqual([]);
  });

  it("refuses accentColor beside accent or accentHue, so neither is dropped in silence", () => {
    for (const other of [{ accent: "jade" }, { accentHue: 90 }]) {
      expect(() => buildThemeCss({ accentColor: "#1e3a5f", ...other })).toThrow(
        /accentColor or accent\/accentHue, not both/,
      );
    }
  });

  it("takes accentColor as a hex colour only", () => {
    for (const accentColor of ["1e3a5f", "#1e3a5", "navy", "oklch(0.5 0.1 200)"]) {
      expect(() => buildThemeCss({ accentColor }), accentColor).toThrow();
    }
  });

  it("checks overrides against the brand's own colours", () => {
    const { warnings } = buildThemeCss({
      accentColor: "#2f5d50",
      overrides: { light: { surface: "#2f5d50" }, dark: { surface: "oklch(0.2 0.01 255)" } },
    });
    expect(warnings).toContain("light: accent-text on surface is 1.00:1, needs 4.5:1");
  });

  it("leaves a pale button's shadow to a theme file that sets it", () => {
    const { css } = buildThemeCss({
      accentColor: "#ffe14d",
      overrides: {
        light: { "button-primary-shadow": "none" },
        dark: { "button-primary-shadow": "none" },
      },
    });
    expect(css).not.toContain("inset 0 0 0 1px var(--merino-track-on)");
  });

  it("keeps overrides per theme, dark also for the system dark scheme", () => {
    const { css } = buildThemeCss({
      overrides: {
        light: { surface: "oklch(0.98 0.01 255)" },
        dark: { surface: "oklch(0.2 0.01 255)" },
      },
    });
    expect(css).toContain('[data-theme="dark"] {\n  --merino-surface: oklch(0.2 0.01 255);');
    expect(css).toContain(
      "@media (prefers-color-scheme: dark) {\n  :root:not([data-theme]) {\n    --merino-surface: oklch(0.2 0.01 255);",
    );
  });

  // Intent: a light value is written on :root, so one named for a single theme shows in the other.
  it("refuses a colour, shadow or hook named for one theme only", () => {
    for (const name of ["surface", "card-shadow", "button-primary-shadow"]) {
      expect(() => buildThemeCss({ overrides: { light: { [name]: "none" } } }), name).toThrow(
        `"${name}" is set in overrides.light only; set it in overrides.dark too.`,
      );
      expect(() => buildThemeCss({ overrides: { dark: { [name]: "none" } } }), name).toThrow(
        `"${name}" is set in overrides.dark only; set it in overrides.light too.`,
      );
    }
  });

  it("takes a shape token for one theme, since it is the same in both", () => {
    const { css } = buildThemeCss({ overrides: { light: { "radius-round": "4px" } } });
    expect(css).toContain("--merino-radius-round: 4px;");
  });

  it("rejects a token that does not exist, so a typo never ships silently", () => {
    expect(() => buildThemeCss({ overrides: { light: { surfce: "oklch(1 0 0)" } } })).toThrow(
      /Unknown token "surfce"/,
    );
  });

  it("rejects a value that could escape its declaration", () => {
    expect(() =>
      buildThemeCss({ overrides: { light: { bg: "red; } body { display: none" } } }),
    ).toThrow(/may not contain/);
  });

  it("rejects a radius or hue out of range", () => {
    expect(() => buildThemeCss({ radius: 40 })).toThrow();
    expect(() => buildThemeCss({ accentHue: 360 })).toThrow();
  });

  it("warns about each pair an override pushes under its contrast minimum", () => {
    const { warnings } = buildThemeCss({
      overrides: {
        light: { "fg-muted": "oklch(0.8 0.01 255)" },
        dark: { "fg-muted": "oklch(0.75 0.01 255)" },
      },
    });
    expect(warnings).toContain("light: fg-muted on bg is 1.84:1, needs 4.5:1");
  });

  it("says when a value cannot be contrast-checked instead of passing it silently", () => {
    const { warnings } = buildThemeCss({
      overrides: { light: { fg: "oklch(0.2 0.01 255)" }, dark: { fg: "var(--brand)" } },
    });
    expect(warnings).toEqual(['dark: "fg" is "var(--brand)", which cannot be contrast-checked']);
  });

  it("has no warnings for a theme that stays within the contrast rules", () => {
    expect(buildThemeCss({ accentHue: 300, density: "comfortable", radius: 4 }).warnings).toEqual(
      [],
    );
  });

  it("matches the committed JSON Schema for editors", () => {
    expect(themeJsonSchema()).toBe(
      readFileSync(new URL("../theme.schema.json", import.meta.url), "utf8"),
    );
  });
});
