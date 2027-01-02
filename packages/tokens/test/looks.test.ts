import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { type Look, looks } from "../src/looks.js";
import { accentPresets } from "../src/scales.js";
import { buildThemeCss, sweepTheme } from "../src/theme.js";
import { BRANDS } from "./brands.js";

const read = (path: string): unknown =>
  JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));

// Widened: until a look has a file, the list's own type says none ever will.
const listed: readonly Look[] = looks;

// A tinted theme of the kind a project writes, and every free look that ships a theme file.
const files: [string, unknown][] = [
  ["a warm tint", { tint: { hue: 40, strength: 3 } }],
  ...listed.flatMap((look): [string, unknown][] =>
    look.tier === "free" && look.file ? [[`listed ${look.id}`, read(`../../../${look.file}`)]] : [],
  ),
];

// A tinted page darker than the card, where a bright colour's track no longer passes.
const tintedPage = {
  tint: { hue: 40, strength: 3 },
  overrides: {
    light: { bg: "var(--merino-neutral-100)" },
    dark: { bg: "var(--merino-neutral-1000)" },
  },
};

describe("whole looks", () => {
  // Intent: a look reads whatever colour a person puts on it.
  it.each(files)("%s passes every pair with every colour in both themes", (_, input) => {
    const failed = sweepTheme(input, BRANDS)
      .filter((r) => !r.pass)
      .map((r) => `${r.theme} ${r.pair.fg} on ${r.pair.bg} ${r.ratio.toFixed(2)}`);
    expect(failed).toEqual([]);
  });

  // Intent: a tint colours Merino's greys and leaves their lightness steps where they are.
  it("makes the greys from a tint's hue and strength", () => {
    const { css } = buildThemeCss({ tint: { hue: 82, strength: 1.7 } });
    expect(css).toContain("--merino-neutral-100: oklch(0.968 0.013 82);");
    expect(css).toContain("--merino-neutral-600: oklch(0.505 0.025 82);");
  });

  it("follows the colour's hue, and the fallback while the colour has none", () => {
    const tint = { hue: "accent", strength: 2.4, fallbackHue: 286 };
    expect(buildThemeCss({ tint, accentHue: 150 }).css).toContain(
      "--merino-neutral-600: oklch(0.505 0.033 150);",
    );
    expect(buildThemeCss({ tint, accent: "neutral" }).css).toContain(
      "--merino-neutral-600: oklch(0.505 0.033 286);",
    );
  });

  // Intent: on a tinted light page a bright colour's track takes one step deeper.
  it("takes a deeper track for a bright colour on a tinted page only", () => {
    const deeper =
      '[data-accent="glacier"] {\n  --merino-preset-light-track-on: var(--merino-accent-600);';
    expect(buildThemeCss(tintedPage).css).toContain(deeper);
    expect(buildThemeCss({}).css).not.toContain("preset-light-track-on");
  });

  // Intent: the light theme's ink never reaches a dark page.
  it("keeps the tint's light fills off an explicitly dark root", () => {
    const { css } = buildThemeCss({ tint: { hue: 82, strength: 1.7 } });
    expect(css).toContain(
      ':root:where(:not([data-theme="dark"])),\n[data-theme="light"] {\n  --merino-fill: ' +
        "color-mix(in oklch, var(--merino-tint-ink) 5%, transparent);",
    );
    expect(css).not.toContain(':root,\n[data-theme="light"] {\n  --merino-fill:');
  });

  // Intent: Default's accent is its grey, so a tint colours it whether the file names Default or not.
  it.each([{}, { accent: "neutral" }])("tints the accent steps of Default (%o)", (named) => {
    const { css } = buildThemeCss({ tint: { hue: 82, strength: 1.7 }, ...named });
    expect(css).toContain(
      ':root:not([data-accent]),\n[data-accent="neutral"] {\n  --merino-accent-50: oklch(0.983 0.013 82);',
    );
  });

  // Intent: a value the contrast check cannot measure is said to be unchecked, never passed.
  it.each([
    ["the ink of a file without a tint", "var(--merino-tint-ink)", undefined],
    ["a step spelled unlike the variable", "var(--merino-neutral-0600)", undefined],
    ["a variable under another prefix", "var(--merino-neutral-600)", "acme"],
    [
      "a mix over 100%",
      "color-mix(in oklch, var(--merino-neutral-950) 101%, transparent)",
      undefined,
    ],
  ])("calls %s unchecked", (_, value, prefix) => {
    const { warnings } = buildThemeCss(
      { overrides: { light: { fg: value }, dark: { fg: "oklch(0.97 0.01 255)" } } },
      prefix ? { prefix } : {},
    );
    expect(warnings).toEqual([`light: "fg" is "${value}", which cannot be contrast-checked`]);
  });

  it("reads a step under the build's own prefix", () => {
    const { warnings } = buildThemeCss(
      {
        overrides: {
          light: { fg: "var(--acme-neutral-950)" },
          dark: { fg: "var(--acme-neutral-50)" },
        },
      },
      { prefix: "acme" },
    );
    expect(warnings).toEqual([]);
  });

  // Intent: under a chosen theme a chosen colour draws its own track, so it steps deeper there
  // even where the file overrides the track.
  it("keeps a preset's deeper track beside an override of the track", () => {
    const { css } = buildThemeCss({
      ...tintedPage,
      overrides: {
        light: { ...tintedPage.overrides.light, "track-on": "var(--merino-accent-700)" },
        dark: { ...tintedPage.overrides.dark, "track-on": "var(--merino-accent-500)" },
      },
    });
    expect(css).toContain(
      '[data-accent="glacier"] {\n  --merino-preset-light-track-on: var(--merino-accent-600);',
    );
  });

  // Intent: a sweep measures the colour a chosen accent draws, not only the file's override of it.
  it("measures a preset's own label beside an override of the label", () => {
    const red = { "accent-fg": "#ff0000" };
    const drawn = new Set(
      sweepTheme({ overrides: { light: red, dark: red } })
        .filter((r) => r.theme === "light" && r.pair.fg === "accent-fg" && r.pair.bg === "accent")
        .filter((r) => r.accent.hue === accentPresets.iris.hue && r.accent.kind === "deep")
        .map((r) => r.shown.fg),
    );
    expect([...drawn].sort()).toEqual(["#ff0000", "#ffffff"]);
  });

  // Intent: the built-in pairs hold at the strongest tint a file may set.
  it.each(["accent", 0, 180] as const)(
    "passes every pair at full strength (hue %s)",
    (hue) => {
      const failed = sweepTheme({ tint: { hue, strength: 4 } }, BRANDS)
        .filter((r) => !r.pass)
        .map((r) => `${r.theme} ${r.pair.fg} on ${r.pair.bg} ${r.ratio.toFixed(3)}`);
      expect(failed).toEqual([]);
    },
    30_000,
  );

  it("thins the light hover fill only where a strong tint needs it", () => {
    const hover = (strength: number) =>
      /--merino-fill-hover: [^;]* (\S+%), transparent/.exec(
        buildThemeCss({ tint: { hue: "accent", strength } }).css,
      )![1];
    expect(hover(4)).toBe("7.5%");
    expect(hover(2.4)).toBe("8%");
  });

  // Intent: the built file itself keeps Merino's inks on a tinted theme's accent fills.
  it("writes Merino's near-white knob and near-black label beside a strong tint", () => {
    const { css } = buildThemeCss({ tint: { hue: "accent", strength: 4 } });
    const block = (selector: string) => css.split(`${selector} {\n`).at(-1)!.split("}")[0];
    // Jade fills deep, so its dark knob is neutral 50; Glacier fills bright, with neutral 1000 labels.
    expect(block('[data-accent="jade"]')).toContain(
      "--merino-preset-dark-thumb-on: oklch(0.983 0.005 255);",
    );
    for (const mode of ["light", "dark"]) {
      expect(block('[data-accent="glacier"]')).toContain(
        `--merino-preset-${mode}-accent-fg: oklch(0.17 0.006 255);`,
      );
    }
    expect(block(":root:not([data-accent])")).toContain(
      "--merino-preset-dark-accent-fg: oklch(0.17 0.006 255);",
    );
  });

  // Intent: a part with its own colour sits on the root's greys, so its mark is stepped on them too.
  it("steps a nested colour's mark on the file's own greys", () => {
    // A surface at the margin: Heather's link passes on every preset's greys, not on those of hue 0.
    const page = {
      tint: { hue: "accent", strength: 4 },
      overrides: {
        light: { bg: "color-mix(in oklch, var(--merino-neutral-400) 53%, transparent)" },
        dark: { bg: "oklch(0.17 0 0)" },
      },
    };
    const heather = (accentHue?: number) =>
      buildThemeCss({ ...page, accentHue })
        .css.split('[data-accent="heather"] {\n')
        .at(-1)!
        .split("}")[0];
    const link = "--merino-preset-light-accent-text: var(--merino-accent-800);";
    expect(heather(0)).toContain(link);
    expect(heather()).not.toContain(link);
  });
});
