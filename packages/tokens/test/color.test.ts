import { describe, expect, it } from "vitest";
import { apcaLc, oklchToSrgb, parseColor, wcagRatio, over, maxChroma } from "../src/color.js";

const white = oklchToSrgb([1, 0, 0]);
const black = oklchToSrgb([0, 0, 0]);

describe("colour maths (CI gates on these, so the reference values come from the standards)", () => {
  it("gives black on white a WCAG ratio of 21:1", () => {
    expect(wcagRatio(black, white)).toBeCloseTo(21, 5);
  });

  it("gives #777777 on white 4.48:1, just under AA", () => {
    const grey = parseColor("#777777")!.srgb;
    expect(wcagRatio(grey, white)).toBeCloseTo(4.48, 2);
  });

  it("gives APCA Lc 106 for black on white and -108 for white on black (W3 0.0.98G)", () => {
    expect(apcaLc(black, white)).toBeCloseTo(106, 0);
    expect(apcaLc(white, black)).toBeCloseTo(-108, 0);
  });

  it("composites a 50 % black over white to mid grey, as a browser draws it", () => {
    const grey = over({ rgb: [0, 0, 0], alpha: 0.5 }, { rgb: [255, 255, 255], alpha: 1 });
    expect(grey.rgb).toEqual([128, 128, 128]);
  });

  it("converts the cobalt accent step 600 to the sRGB value its spec contrast is based on", () => {
    expect(wcagRatio(white, oklchToSrgb([0.555, 0.2, 262]))).toBeCloseTo(4.93, 1);
  });

  it("cuts chroma to the sRGB gamut and leaves in-gamut chroma alone", () => {
    expect(maxChroma(0.5, 0.05, 262)).toBe(0.05);
    expect(maxChroma(0.9, 0.3, 262)).toBeLessThan(0.1);
  });

  it("parses oklch with alpha and rejects colours it cannot read", () => {
    expect(parseColor("oklch(0.5 0.1 200 / 0.4)")?.srgb.alpha).toBe(0.4);
    expect(parseColor("var(--x)")).toBeNull();
  });
});
