import { describe, expect, it } from "vitest";
import { generateTokensCss } from "../src/css.js";
import { motionFeelValues, springAt, springCss } from "../src/foundation.js";
import { buildThemeCss } from "../src/theme.js";

// Intent: the approved feel numbers: crisp and lively durations and springs.
const peak = (spec: Parameters<typeof springAt>[0]) =>
  Math.max(...Array.from({ length: 3000 }, (_, i) => springAt(spec, i / 1000)));

describe("motion feels", () => {
  it("keeps the approved durations and spring numbers", () => {
    expect(motionFeelValues.crisp.durations).toEqual({ fast: 80, base: 120, slow: 180 });
    expect(motionFeelValues.lively.durations).toEqual({ fast: 120, base: 200, slow: 280 });
    expect(
      Object.values(motionFeelValues.crisp.springs).map((s) => [s.stiffness, s.damping]),
    ).toEqual([
      [2200, 90],
      [1300, 68],
      [1800, 80],
      [1150, 64],
    ]);
    expect(
      Object.values(motionFeelValues.lively.springs).map((s) => [s.stiffness, s.damping]),
    ).toEqual([
      [600, 34],
      [420, 29],
      [700, 37],
      [380, 27],
    ]);
  });

  it("crisp never overshoots visibly and lively overshoots by about 4 percent", () => {
    for (const s of Object.values(motionFeelValues.crisp.springs))
      expect(peak(s)).toBeLessThan(1.001);
    for (const s of Object.values(motionFeelValues.lively.springs)) {
      expect(peak(s)).toBeGreaterThan(1.035);
      expect(peak(s)).toBeLessThan(1.055);
    }
  });

  it("writes each feel's springs through springCss and steps aside for reduced motion", () => {
    const css = generateTokensCss();
    const crisp = springCss(motionFeelValues.crisp.springs.press);
    expect(css).toContain(`--merino-spring-press: ${crisp.duration} ${crisp.easing};`);
    expect(css).toContain(
      '[data-motion-feel="crisp"]:not([data-motion="reduced"], [data-motion="reduced"] *) {\n  --merino-dur-fast: 80ms;',
    );
    expect(css).toContain(
      ':root:not([data-motion])[data-motion-feel="lively"] {\n    --merino-dur-fast: 120ms;\n    --merino-dur-base: 120ms;\n    --merino-dur-slow: 120ms;\n    --merino-spring-press: 0ms linear;',
    );
  });

  it("a theme file's motionFeel sets the default feel only while nothing else is chosen", () => {
    const { css } = buildThemeCss({ motionFeel: "crisp" });
    expect(css).toContain(
      ':root:not([data-motion-feel]):not([data-motion="reduced"]) {\n  --merino-dur-fast: 80ms;',
    );
    expect(css).toContain(
      "@media (prefers-reduced-motion: reduce) {\n  :root:not([data-motion-feel]):not([data-motion]) {\n    --merino-dur-fast: 120ms;",
    );
    expect(buildThemeCss({ motionFeel: "calm" }).css).not.toContain("data-motion-feel");
    expect(() => buildThemeCss({ motionFeel: "wild" })).toThrow();
  });
});

// Intent (request): what opens does so gradually, at the approved 360 ms with the calm feel; crisp takes
// 0.65 and lively 1.15 of every time, a fold never overshoots, and theme files carry the values.
describe("opening and closing", () => {
  it.each([
    ["crisp", "234ms", "156ms", "156ms", "91ms"],
    ["lively", "414ms", "276ms", "276ms", "161ms"],
  ])("writes the %s times into a theme file", (feel, open, close, grow, shrink) => {
    const { css } = buildThemeCss({ motionFeel: feel as "crisp" | "lively" });
    expect(css).toContain(`--merino-open-fold-time: ${open};`);
    expect(css).toContain(`--merino-close-fold-time: ${close};`);
    expect(css).toContain(`--merino-open-grow: ${grow} linear(`);
    expect(css).toContain(`--merino-close-grow: ${shrink} var(--merino-ease-exit);`);
  });

  it("never takes a fold past its height, and lets only grow and rise pop when lively", () => {
    const css = buildThemeCss({ motionFeel: "lively" }).css;
    // The highest point the curve of `name` reaches, over every block the file writes it in.
    const peak = (name: string) =>
      Math.max(
        ...[
          ...css.matchAll(new RegExp(`--merino-${name}: [^;]*?linear\\(([^)]*)\\)`, "g")),
        ].flatMap((found) => found[1]!.split(",").map(Number)),
      );
    expect(peak("open-fold-ease")).toBe(1);
    expect(peak("open-slide")).toBe(1);
    expect(peak("open-grow")).toBeGreaterThan(1.02);
    expect(peak("open-rise")).toBeGreaterThan(1.02);
  });
});
