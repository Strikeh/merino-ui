import { describe, expect, it } from "vitest";
import { builtInColors, drawn } from "../src/contrast.js";
import { accentPresets } from "../src/scales.js";

// Code lies on a soft fill on any surface, and the line with an error is tinted further.
const surfaces = [["bg"], ["surface"], ["sheet"], ["bg", "stage"]];
const lines = [
  { bg: "fill", grounds: surfaces },
  { bg: "danger-subtle", grounds: surfaces.map((ground) => [...ground, "fill"]) },
];
// What Code editor colours text with, in its full, accent and ink sets.
const inks = ["code-keyword", "code-name", "code-string", "code-number", "fg-muted", "accent-text"];

describe("code colours (intent: every colour set of Code editor reads in light and dark)", () => {
  it.each(["light", "dark"] as const)("holds 4.5:1 for every accent on %s", (theme) => {
    const failed = Object.entries(accentPresets).flatMap(([name, accent]) => {
      const colors = builtInColors(theme, accent);
      return inks.flatMap((fg) =>
        lines.flatMap(({ bg, grounds }) => {
          const ratio = drawn(colors, { fg, bg, grounds, min: 4.5, purpose: "" })?.ratio ?? 0;
          return ratio < 4.5 ? [`${name} ${fg} on ${bg} ${ratio.toFixed(2)}`] : [];
        }),
      );
    });
    expect(failed).toEqual([]);
  });
});
