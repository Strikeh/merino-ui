import { floorTo, maxChroma, type Oklch } from "./color.js";
import { inkColor, neutralScale, neutralSteps, NEUTRAL_HUE, type NeutralStep } from "./scales.js";

export interface Tint {
  /** OKLCH hue 0-359 of the greys, or `accent` for the hue of the colour in use. */
  hue: number | "accent";
  /** How many times Merino's own chroma the greys take. */
  strength: number;
  /** The hue while the colour has none of its own, as Default; Merino's grey hue unless named. */
  fallbackHue?: number;
}

/** A tint always adds this much chroma, so that the palest step, nearly white, still shows its hue. */
const TINT_FLOOR = 0.005;

export const tintHue = (tint: Tint, accentHue: number | null): number =>
  tint.hue === "accent" ? (accentHue ?? tint.fallbackHue ?? NEUTRAL_HUE) : tint.hue;

/** The greys and the ink of soft fills. */
export interface Greys {
  neutral: Record<NeutralStep, Oklch>;
  ink: Oklch;
}

export const merinoGreys: Greys = { neutral: neutralScale, ink: inkColor };

/** Merino's greys and ink at another hue and strength. Lightness never moves. */
export function tintedGreys(hue: number, strength: number): Greys {
  const neutral = Object.fromEntries(
    neutralSteps.map((step) => {
      const [l, c] = neutralScale[step];
      return [step, [l, floorTo(maxChroma(l, c * strength + TINT_FLOOR, hue), 3), hue] as Oklch];
    }),
  ) as Record<NeutralStep, Oklch>;
  const [l, c] = inkColor;
  return { neutral, ink: [l, floorTo(maxChroma(l, c, hue), 3), hue] };
}
