import { describe, expect, it } from "vitest";
import {
  glassColours,
  glassPairs,
  glassRatio,
  glassReport,
  glassStacks,
  glassSweep,
} from "../src/glass-contrast.js";
import { glassValues } from "../src/glass.js";
import { sweepAccents } from "../src/contrast.js";

// Intent: the approved goal for the glass surface: "glass pairs over all picture colours at 4.5:1 text
// and 3:1 marks, light and dark" and "grey text never on two stacked tiles".
describe("glass contrast", () => {
  const results = glassSweep(sweepAccents);

  it("finds no pair below its minimum", () => {
    expect(results.filter((r) => r.ratio < r.pair.min)).toEqual([]);
  });

  it("asks 4.5 of text and 3 of marks, in both themes and at all three strengths", () => {
    expect([...new Set(results.map((r) => r.pair.min))].sort()).toEqual([3, 4.5]);
    expect([...new Set(results.map((r) => r.theme))].sort()).toEqual(["dark", "light"]);
    expect([...new Set(results.map((r) => r.strength))].sort()).toEqual([
      "balanced",
      "clear",
      "dense",
    ]);
  });

  it("never measures quiet text on two stacked tiles", () => {
    for (const pair of glassPairs.filter((p) => /fg-(muted|subtle)/.test(p.fg)))
      for (const stack of glassStacks(pair))
        expect(stack.includes("piece") && stack.includes("tile"), `${pair.fg} on ${pair.bg}`).toBe(
          false,
        );
  });

  // A picture can bring the ground to any lightness between its darkest and its lightest.
  it("reads a colour the ground itself can take as unreadable", () => {
    const colours = glassColours("clear", "dark", sweepAccents[0]!);
    const pair = glassPairs.find((p) => p.fg === "fg" && p.bg === "surface")!;
    const grey = { rgb: [62, 62, 62] as const, alpha: 1 };
    expect(glassRatio({ ...colours, fg: grey }, pair, "clear", "dark")).toBeLessThan(1.05);
  });

  it("writes the glass pairs into the contrast report", () => {
    const report = glassReport(results);
    expect(report).toContain("## Glass");
    expect(report).toContain("| `fg-muted` on `surface` | 4.5:1 |");
  });

  it("fails a tint too weak to read through", () => {
    const tint = glassValues.clear.light.tint;
    glassValues.clear.light.tint = 0;
    const weak = glassSweep(sweepAccents).filter((r) => r.ratio < r.pair.min);
    glassValues.clear.light.tint = tint;
    expect(weak.length).toBeGreaterThan(0);
  });
});
