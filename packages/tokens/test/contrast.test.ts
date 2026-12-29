import { describe, expect, it } from "vitest";
import { oklchToSrgb } from "../src/color.js";
import {
  builtInColors,
  checkPairs,
  contrastReport,
  flatten,
  pairs,
  sweep,
  sweepAccents,
  sweepHues,
} from "../src/contrast.js";

const deep = { hue: 214, kind: "deep" } as const;

describe("contrast gate (WCAG 2.2 AA, every text/surface pair, both themes, every accent)", () => {
  it("sweeps every pair at every accent hue in both themes without a failure", () => {
    const results = sweep();
    const failures = results
      .filter((r) => !r.pass)
      .map(
        (r) =>
          `${r.theme} hue ${r.accent.hue} ${r.accent.kind} ${r.pair.fg}/${r.pair.bg} ${r.ratio.toFixed(2)}`,
      );
    expect(failures).toEqual([]);
    expect(results).toHaveLength(pairs.length * 2 * sweepAccents.length);
  });

  it("sweeps the neutral Default, and every named hue both as a deep and as a bright accent", () => {
    expect(sweepHues).toEqual(expect.arrayContaining([214, 236, 262, 286, 310, 4, 48, 150, 170]));
    expect(sweepAccents).toContainEqual({ hue: null, kind: "ink" });
    for (const hue of [214, 236, 262, 286, 310, 4, 48, 150, 170]) {
      expect(sweepAccents).toContainEqual({ hue, kind: "deep" });
      expect(sweepAccents).toContainEqual({ hue, kind: "bright" });
    }
  });

  it("fails a theme whose secondary text is too light on the page", () => {
    const colors = builtInColors("light", deep);
    colors["fg-muted"] = oklchToSrgb([0.7, 0.01, 255]);
    const failed = checkPairs(flatten(colors), "light", deep).filter((r) => !r.pass);
    expect(failed.map((r) => `${r.pair.fg} on ${r.pair.bg}`)).toContain("fg-muted on bg");
  });

  it("composites translucent fills over the surface before measuring", () => {
    const colors = builtInColors("dark", deep);
    const flat = flatten(colors);
    expect(flat["accent-subtle"]!.alpha).toBe(1);
    expect(colors["accent-subtle"]!.alpha).toBeCloseTo(0.18);
  });

  it("reports APCA beside WCAG in the report, without gating on it", () => {
    const report = contrastReport(sweep([deep]));
    expect(report).toContain("lowest Lc light");
    expect(report).toContain("WCAG 2.2 failures: **0**");
  });
});
