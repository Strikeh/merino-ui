import { floorTo, maxChroma, oklchToSrgb, wcagRatio, type Oklch } from "./color.js";

export const neutralSteps = [
  0, 50, 100, 150, 200, 300, 400, 500, 550, 600, 700, 800, 850, 900, 950, 1000,
] as const;
export const hueSteps = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;
export type NeutralStep = (typeof neutralSteps)[number];
export type HueStep = (typeof hueSteps)[number];

/** Direction A (Precision): cool graphite, hue 255. Chroma follows a bell over lightness. */
const neutralData: Record<NeutralStep, readonly [l: number, c: number]> = {
  0: [0.995, 0.002],
  50: [0.983, 0.005],
  100: [0.968, 0.005],
  150: [0.951, 0.005],
  200: [0.926, 0.005],
  300: [0.88, 0.006],
  400: [0.79, 0.009],
  500: [0.64, 0.011],
  // The edge that bounds a control on a light page or a soft fill, at 3:1 on both.
  550: [0.59, 0.012],
  600: [0.505, 0.012],
  700: [0.435, 0.012],
  800: [0.34, 0.01],
  850: [0.288, 0.009],
  900: [0.243, 0.008],
  950: [0.205, 0.007],
  1000: [0.17, 0.006],
};
export const NEUTRAL_HUE = 255;
/** The cool ink that soft fills and hairlines are a thin layer of on a light page. */
export const inkColor: Oklch = [0.32, 0.045, NEUTRAL_HUE];

export const neutralScale = Object.fromEntries(
  neutralSteps.map((s) => [s, [neutralData[s][0], neutralData[s][1], NEUTRAL_HUE] as Oklch]),
) as Record<NeutralStep, Oklch>;

/** Status hues are fixed, so their scales are literal values from the token spec. */
const statusData = {
  success: {
    hue: 150,
    steps: {
      50: [0.975, 0.018],
      100: [0.945, 0.039],
      200: [0.895, 0.069],
      300: [0.825, 0.105],
      400: [0.74, 0.135],
      500: [0.655, 0.15],
      600: [0.543, 0.15],
      700: [0.476, 0.131],
      800: [0.405, 0.112],
      900: [0.33, 0.091],
      950: [0.27, 0.075],
    },
  },
  warning: {
    hue: 72,
    steps: {
      50: [0.975, 0.019],
      100: [0.945, 0.042],
      200: [0.895, 0.074],
      300: [0.825, 0.112],
      400: [0.74, 0.144],
      500: [0.655, 0.14],
      600: [0.555, 0.119],
      700: [0.48, 0.103],
      800: [0.405, 0.087],
      900: [0.33, 0.071],
      950: [0.27, 0.058],
    },
  },
  danger: {
    hue: 26,
    steps: {
      50: [0.975, 0.012],
      100: [0.945, 0.027],
      200: [0.895, 0.055],
      300: [0.825, 0.098],
      400: [0.74, 0.158],
      500: [0.655, 0.2],
      600: [0.555, 0.2],
      700: [0.48, 0.184],
      800: [0.405, 0.16],
      900: [0.33, 0.132],
      950: [0.27, 0.104],
    },
  },
  info: {
    hue: 240,
    steps: {
      50: [0.975, 0.013],
      100: [0.945, 0.029],
      200: [0.895, 0.057],
      300: [0.825, 0.098],
      400: [0.74, 0.126],
      500: [0.655, 0.14],
      600: [0.555, 0.127],
      700: [0.48, 0.11],
      800: [0.405, 0.093],
      900: [0.33, 0.076],
      950: [0.27, 0.062],
    },
  },
} as const;

export const statusNames = ["success", "warning", "danger", "info"] as const;
export type StatusName = (typeof statusNames)[number];

export const statusScale = (name: StatusName): Record<HueStep, Oklch> =>
  Object.fromEntries(
    hueSteps.map((s) => {
      const [l, c] = statusData[name].steps[s];
      return [s, [l, c, statusData[name].hue] as Oklch];
    }),
  ) as Record<HueStep, Oklch>;

const accentLightness: Record<HueStep, number> = {
  50: 0.975,
  100: 0.945,
  200: 0.895,
  300: 0.825,
  400: 0.74,
  500: 0.655,
  600: 0.599,
  700: 0.512,
  800: 0.433,
  900: 0.35,
  950: 0.29,
};
/** Most chroma each step may carry; the sRGB gamut cuts it further at some hues. */
const accentChromaCap: Record<HueStep, number> = {
  50: 0.024,
  100: 0.052,
  200: 0.092,
  300: 0.15,
  400: 0.2,
  500: 0.23,
  600: 0.235,
  700: 0.21,
  800: 0.16,
  900: 0.132,
  950: 0.104,
};
/**
 * Minimum contrast of white against steps 500 to 950. Steps 600 and up carry white labels; 500 is
 * the mark of a bright accent and needs 3:1 on a white card and under a white switch thumb, with
 * room for the off-white those are drawn in.
 */
export const whiteTextTarget: Partial<Record<HueStep, number>> = {
  500: 3.15,
  600: 4.65,
  700: 6.2,
  800: 8.5,
  900: 11,
  950: 13,
};
const WHITE = oklchToSrgb([1, 0, 0]);

/**
 * One scale step: `wanted` chroma cut to what sRGB shows, and lightness lowered from `l` until white
 * reaches `target` against the step.
 */
export function fitStep(l: number, wanted: number, hue: number, target?: number): Oklch {
  for (;;) {
    const c = floorTo(maxChroma(l, wanted, hue), 3);
    const ok = target === undefined || wcagRatio(WHITE, oklchToSrgb([l, c, hue])) >= target;
    if (ok || l < 0.1) return [Math.round(l * 1000) / 1000, c, hue];
    l = Math.round((l - 0.004) * 1000) / 1000;
  }
}

/**
 * Accent scale for any hue 0-359. Chroma is cut to what sRGB can show at each step's
 * lightness; steps 500 and up are darkened until white reaches its target contrast.
 * A null hue is the neutral preset, whose steps are the neutral scale's.
 */
export function accentScale(hue: number | null): Record<HueStep, Oklch> {
  if (hue === null) {
    return Object.fromEntries(hueSteps.map((s) => [s, neutralScale[s]])) as Record<HueStep, Oklch>;
  }
  const scale = {} as Record<HueStep, Oklch>;
  for (const step of hueSteps) {
    scale[step] = fitStep(accentLightness[step], accentChromaCap[step], hue, whiteTextTarget[step]);
  }
  return scale;
}

/**
 * How an accent fills: `deep` carries a white label, `bright` a near-black one on a lighter step,
 * and `ink` is the neutral scale, dark on a light page and light on a dark one.
 */
export type AccentKind = "deep" | "bright" | "ink";

export interface Accent {
  /** OKLCH hue 0-359; null for the neutral scale. */
  hue: number | null;
  kind: AccentKind;
}

/** Named accents, in the order pickers show them. `neutral` is the library's default. */
export const accentPresets = {
  neutral: { hue: null, kind: "ink" },
  azure: { hue: 214, kind: "deep" },
  glacier: { hue: 236, kind: "bright" },
  cobalt: { hue: 262, kind: "deep" },
  iris: { hue: 286, kind: "deep" },
  heather: { hue: 310, kind: "bright" },
  rose: { hue: 4, kind: "deep" },
  ember: { hue: 48, kind: "bright" },
  meadow: { hue: 150, kind: "bright" },
  jade: { hue: 170, kind: "deep" },
} as const satisfies Record<string, Accent>;
export type AccentPreset = keyof typeof accentPresets;
/** The preset an element without data-accent gets. */
export const DEFAULT_ACCENT: AccentPreset = "neutral";
