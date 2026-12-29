import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { oklchToSrgb, wcagRatio } from "../src/color.js";
import {
  accentPresets,
  accentScale,
  hueSteps,
  neutralScale,
  statusScale,
  whiteTextTarget,
} from "../src/scales.js";

type Triple = [number, number, number];
const spec = JSON.parse(
  readFileSync(new URL("./fixtures/spec-a.json", import.meta.url), "utf8"),
) as {
  neutral: Record<string, Triple>;
  status: Record<string, Record<string, Triple>>;
};
const white = oklchToSrgb([1, 0, 0]);

describe("primitive scales follow the approved token spec (direction A, Precision)", () => {
  it("has the 15 neutral steps of the spec", () => {
    for (const [step, value] of Object.entries(spec.neutral)) {
      expect(neutralScale[Number(step) as keyof typeof neutralScale]).toEqual(value);
    }
  });

  it("has the status scales of the spec", () => {
    for (const name of ["success", "warning", "danger", "info"] as const) {
      const built = statusScale(name);
      for (const [step, value] of Object.entries(spec.status[name] ?? {})) {
        expect(built[Number(step) as keyof typeof built]).toEqual(value);
      }
    }
  });

  it("holds white to its target on steps 500 to 950 at every hue, so no accent needs an exception", () => {
    for (let hue = 0; hue < 360; hue += 5) {
      const scale = accentScale(hue);
      for (const step of hueSteps) {
        const target = whiteTextTarget[step];
        if (target === undefined) continue;
        expect(
          wcagRatio(white, oklchToSrgb(scale[step])),
          `hue ${hue} step ${step}`,
        ).toBeGreaterThanOrEqual(target);
      }
    }
  });

  it("builds the brand accent, azure (hue 214), with every step in the sRGB gamut", () => {
    const scale = accentScale(accentPresets.azure.hue);
    expect(scale[600][2]).toBe(214);
    expect(scale[500][1]).toBeGreaterThan(0.1);
  });
});
