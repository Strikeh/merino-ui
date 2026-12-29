import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { springAt, springCss, springs, type SpringName } from "../src/foundation.js";

const spec = JSON.parse(
  readFileSync(new URL("./fixtures/spec-a.json", import.meta.url), "utf8"),
) as Record<
  "springs",
  Record<
    string,
    { stiffness: number; damping: number; mass: number; duration: string; easing: string }
  >
>;

describe("motion springs (Motion gets stiffness/damping/mass, CSS gets a sampled linear() easing)", () => {
  it.each(Object.keys(springs) as SpringName[])(
    "%s keeps the physical values of the spec and samples to its exact CSS easing and duration",
    (name) => {
      const want = spec.springs[`spring-${name}`]!;
      expect(springs[name]).toEqual({
        stiffness: want.stiffness,
        damping: want.damping,
        mass: want.mass,
      });
      expect(springCss(springs[name])).toEqual({ duration: want.duration, easing: want.easing });
    },
  );

  it("overshoots the target by under 1 % for press (damping ratio about 0.87)", () => {
    const peak = Math.max(
      ...Array.from({ length: 400 }, (_, i) => springAt(springs.press, i / 1000)),
    );
    expect(peak).toBeGreaterThan(1);
    expect(peak).toBeLessThan(1.01);
  });
});
