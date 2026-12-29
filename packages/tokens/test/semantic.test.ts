import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { oklchToSrgb } from "../src/color.js";
import { accentPresets } from "../src/scales.js";
import { resolveSemantics } from "../src/semantic.js";

const spec = JSON.parse(
  readFileSync(new URL("./fixtures/spec-a.json", import.meta.url), "utf8"),
) as { semantic: Record<"light" | "dark", Record<string, number[]>> };

describe("semantic roles resolve to the values the approved spec lists (cobalt, hue 262)", () => {
  for (const theme of ["light", "dark"] as const) {
    it(`matches every ${theme} token of the spec`, () => {
      const built = resolveSemantics(theme, accentPresets.cobalt);
      expect(Object.keys(built).sort()).toEqual(Object.keys(spec.semantic[theme]).sort());
      for (const [token, want] of Object.entries(spec.semantic[theme])) {
        const got = built[token]!;
        const [l = 0, c = 0, h = 0, a = 1] = want;
        expect(Math.abs(got.oklch[0] - l), `${theme} ${token} L`).toBeLessThanOrEqual(0.0041);
        expect(Math.abs(got.oklch[1] - c), `${theme} ${token} C`).toBeLessThanOrEqual(0.0011);
        if (c > 0) expect(got.oklch[2], `${theme} ${token} H`).toBe(h);
        expect(got.alpha, `${theme} ${token} alpha`).toBe(a);
      }
    });
  }
});

// The main button of each accent as approved for the neutral Default and the nine accents:
// [name, fill on light, fill on dark, label on light, label on dark].
const approved = [
  ["neutral", "#15171a", "#f7fafd", "#fcfdff", "#0e1012"],
  ["azure", "#017f93", "#01697a", "#ffffff", "#ffffff"],
  ["glacier", "#18b8ff", "#18b8ff", "#0e1012", "#0e1012"],
  ["cobalt", "#1c68ff", "#1256d8", "#ffffff", "#ffffff"],
  ["iris", "#7755fc", "#6445d6", "#ffffff", "#ffffff"],
  ["heather", "#ce86ff", "#ce86ff", "#0e1012", "#0e1012"],
  ["rose", "#e1046c", "#bc0059", "#ffffff", "#ffffff"],
  ["ember", "#ff843b", "#ff843b", "#0e1012", "#0e1012"],
  ["meadow", "#14cc61", "#14cc61", "#0e1012", "#0e1012"],
  ["jade", "#018467", "#006e55", "#ffffff", "#ffffff"],
] as const;

const hex = (theme: "light" | "dark", name: keyof typeof accentPresets, token: string) => {
  const { oklch } = resolveSemantics(theme, accentPresets[name])[token]!;
  return `#${oklchToSrgb(oklch)
    .rgb.map((channel) => Math.round(channel).toString(16).padStart(2, "0"))
    .join("")}`;
};

describe("each accent's main button wears the approved colours", () => {
  it("offers Default first, then the nine accents, and nothing else", () => {
    expect(Object.keys(accentPresets)).toEqual(approved.map(([name]) => name));
  });

  it.each(approved)("fills and labels %s", (name, light, dark, lightLabel, darkLabel) => {
    expect([hex("light", name, "accent"), hex("dark", name, "accent")]).toEqual([light, dark]);
    expect([hex("light", name, "accent-fg"), hex("dark", name, "accent-fg")]).toEqual([
      lightLabel,
      darkLabel,
    ]);
  });
});
