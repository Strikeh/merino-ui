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
