/**
 * A theme from any brand colour. The main button keeps the colour itself and the label adapts.
 * Links, the focus ring and marks take the colour only where all their contrast pairs pass, and the
 * other accent roles stay on Merino's own steps in that hue. A near-black colour is ink, as Default
 * is. `accentHue` is the other rule: the hue alone.
 */
import {
  floorTo,
  formatHex,
  formatOklch,
  maxChroma,
  oklchToSrgb,
  parseColor,
  srgbToOklch,
  wcagRatio,
  type Oklch,
  type Srgb,
} from "./color.js";
import { drawn, pairs } from "./contrast.js";
import { presetLines } from "./css.js";
import { depthTokens } from "./foundation.js";
import {
  accentScale,
  fitStep,
  hueSteps,
  neutralScale,
  statusScale,
  whiteTextTarget,
  type Accent,
  type AccentKind,
  type HueStep,
} from "./scales.js";
import { primitivesFor, refsFor, resolveRef, themes, toSrgb, type Theme } from "./semantic.js";
import type { Greys } from "./tint.js";

/** A dark fill is lifted until it stands this far from the dark card. */
const DARK_FILL_FLOOR = 2;
/** A fill closer than this to the light card gets an edge. */
const PALE_FILL_LIMIT = 1.6;
/** OKLab distance from Delete's red under which the two are hard to tell apart. */
const NEAR_DELETE = 0.09;

export interface Brand {
  /** The picked colour, `#rrggbb`. */
  color: string;
  /** The main button: the picked colour, moved in lightness only where neither label reads on it. */
  fill: string;
  hue: number;
  kind: AccentKind;
  label: "white" | "near-black";
  /** The fill barely stands out on a light page, so the button needs an edge there. */
  pale: boolean;
  nearDelete: boolean;
  scale: Record<HueStep, Oklch>;
  /** Roles written as a colour of their own; every other role reads its kind's scale step. */
  own: Record<Theme, Partial<Record<string, string>>>;
}

const WHITE = oklchToSrgb([1, 0, 0]);
const INK = oklchToSrgb(neutralScale[1000]);

export function hexColor(input: string): string {
  const parsed = input.trim().startsWith("#") ? parseColor(input) : null;
  if (!parsed) throw new Error(`"${input}" is not a hex colour such as #2f5d50`);
  return formatHex(parsed.srgb);
}

const srgb = (hex: string): Srgb => parseColor(hex)!.srgb;

const inGamutSrgb = (l: number, c: number, h: number): Srgb =>
  oklchToSrgb([l, floorTo(maxChroma(l, c, h), 3), h]);

const labelOn = (fill: Srgb): Brand["label"] | null =>
  wcagRatio(WHITE, fill) >= 4.5 ? "white" : wcagRatio(INK, fill) >= 4.5 ? "near-black" : null;

/** The colour itself, or the nearest lightness of it that white or near-black reads on. */
function readableFill(color: string): { fill: string; l: number; label: Brand["label"] } {
  const [l, c, h] = srgbToOklch(srgb(color));
  const own = labelOn(srgb(color));
  if (own) return { fill: color, l, label: own };
  for (let d = 0.002; d < 1; d += 0.002) {
    for (const candidate of [l - d, l + d]) {
      const moved = inGamutSrgb(candidate, c, h);
      const label = labelOn(moved);
      if (label) return { fill: formatHex(moved), l: candidate, label };
    }
  }
  throw new Error(`No lightness of ${color} carries a label`);
}

/** Merino's scale for the hue with its chroma turned down to how vivid the brand is. */
function scaleFor(hue: number, vivid: number): Record<HueStep, Oklch> {
  const base = accentScale(hue);
  const scale = {} as Record<HueStep, Oklch>;
  for (const step of hueSteps) {
    const [l, c] = base[step];
    scale[step] = fitStep(l, floorTo(c * vivid, 3), hue, whiteTextTarget[step]);
  }
  return scale;
}

function nearDeleteRed([l, c, h]: Oklch): boolean {
  const [l2, c2, h2] = statusScale("danger")[600];
  const rad = Math.PI / 180;
  return (
    Math.hypot(
      l - l2,
      c * Math.cos(h * rad) - c2 * Math.cos(h2 * rad),
      c * Math.sin(h * rad) - c2 * Math.sin(h2 * rad),
    ) < NEAR_DELETE
  );
}

/** The roles that take the picked colour when every pair they appear in still passes. */
const COLOR_ROLES = ["accent-text", "ring", "track-on"] as const;

export function brandRule(input: string): Brand {
  const color = hexColor(input);
  const [, c, h] = srgbToOklch(srgb(color));
  const { fill, l, label } = readableFill(color);
  // A near-black brand is Default's case: ink on light, near white on dark.
  const kind: AccentKind = c < 0.03 && l < 0.35 ? "ink" : label === "white" ? "deep" : "bright";
  // A grey's measured hue is rounding noise.
  const hue = c < 0.001 ? 0 : Math.round(h) % 360;
  const vivid = Math.min(
    1,
    c / Math.max(0.02, maxChroma(Math.min(0.9, Math.max(0.3, l)), 0.2, hue)),
  );
  const brand: Brand = {
    color,
    fill,
    hue,
    kind,
    label,
    pale: wcagRatio(srgb(fill), oklchToSrgb(neutralScale[0])) < PALE_FILL_LIMIT,
    nearDelete: nearDeleteRed(srgbToOklch(srgb(fill))),
    scale: scaleFor(hue, vivid),
    own: { light: {}, dark: {} },
  };
  const ink = label === "white" ? WHITE : INK;
  const card = oklchToSrgb(neutralScale[950]);
  /**
   * The colour one step from `from`, or null where it loses the label or stands under `floor` from
   * the dark card. A step counted from near pure black cannot be seen, so it starts no lower than
   * the darkest neutral.
   */
  const stepped = (from: number, step: number, floor = 1) => {
    const l = Math.max(from, neutralScale[1000][0]) + step;
    const moved = inGamutSrgb(Math.min(0.985, Math.max(0.12, l)), c, h);
    return wcagRatio(ink, moved) >= 4.5 && wcagRatio(moved, card) >= floor
      ? formatHex(moved)
      : null;
  };

  if (kind === "ink") {
    // Dark keeps Default's near-white ink.
    Object.assign(brand.own.light, {
      accent: fill,
      "accent-hover": stepped(l, 0.1) ?? fill,
      "accent-active": stepped(l, 0.16) ?? fill,
      "accent-fg": "oklch(1 0 0)",
    });
    return brand;
  }

  for (const theme of themes) {
    let themeFill = fill;
    let themeL = l;
    if (theme === "dark") {
      while (wcagRatio(srgb(themeFill), card) < DARK_FILL_FLOOR) {
        themeL += 0.004;
        themeFill = formatHex(inGamutSrgb(themeL, c, h));
      }
    }
    // A fill near either end of lightness has room to shade one way only. Under a white label the
    // darker step comes first, and the lighter one where the darker would sink into the dark card. A
    // shorter step either way is for the pressed colours a full one would sink or leave unlabelled,
    // and hover then takes a shorter one the same way, so that the two stay apart.
    const hover =
      label === "white"
        ? themeL < 0.36
          ? [0.07]
          : [-0.06, 0.06]
        : themeL > 0.9
          ? [-0.05]
          : [0.06];
    const active =
      label === "white"
        ? themeL < 0.36
          ? [0.12]
          : [-0.11, 0.11, -0.07, 0.07]
        : themeL > 0.9
          ? [-0.1]
          : [-0.07, 0.11];
    const floor = theme === "dark" ? DARK_FILL_FLOOR : 1;
    const first = (steps: number[]) => {
      for (const step of steps) {
        const shade = stepped(themeL, step, floor);
        if (shade) return { step, shade };
      }
      return { step: 0, shade: themeFill };
    };
    const pressed = first(active);
    const short = label === "white" && Math.abs(pressed.step) === 0.07;
    const own = brand.own[theme];
    own["accent"] = themeFill;
    own["accent-hover"] = first(short ? [Math.sign(pressed.step) * 0.03] : hover).shade;
    own["accent-active"] = pressed.shade;

    const steps = stepColors(brand, theme);
    for (const role of COLOR_ROLES) {
      const tried = { ...steps, [role]: srgb(fill) };
      const passes = pairs
        .filter((pair) => pair.fg === role || pair.bg === role)
        .every((pair) => drawn(tried, pair)!.ratio >= pair.min);
      if (passes) own[role] = fill;
    }
  }
  return brand;
}

/** Every role on its kind's scale step, before the brand's own colours. */
function stepColors(brand: Brand, theme: Theme, greys?: Greys): Record<string, Srgb> {
  const primitives = { ...primitivesFor(null, greys), accent: brand.scale };
  return Object.fromEntries(
    refsFor(brand.kind).map(([token, light, dark]) => [
      token,
      toSrgb(resolveRef(theme === "light" ? light : dark, primitives)),
    ]),
  );
}

/** Every semantic colour of one theme as the browser draws it. */
export function brandColors(brand: Brand, theme: Theme, greys?: Greys): Record<string, Srgb> {
  const own = Object.entries(brand.own[theme]).map(([token, value]) => [
    token,
    parseColor(value!)!.srgb,
  ]);
  return {
    ...stepColors(brand, theme, greys),
    ...(Object.fromEntries(own) as Record<string, Srgb>),
  };
}

export const brandAccent = ({ hue, kind }: Brand): Accent => ({
  hue: kind === "ink" ? null : hue,
  kind,
});

/**
 * The CSS blocks that dress the foundation in a brand. `paleEdge` is off when the theme file sets the
 * primary button's shadow itself.
 */
export function brandSections(
  brand: Brand,
  prefix: string,
  { paleEdge = true }: { paleEdge?: boolean } = {},
): string[] {
  const line = (name: string, value: string) => `  --${prefix}-${name}: ${value};`;
  const scale = hueSteps.map((step) => line(`accent-${step}`, formatOklch(brand.scale[step])));
  const sections = [
    `:root:not([data-accent]) {\n${[...scale, ...presetLines(prefix, brand.kind, brand.own)].join("\n")}\n}`,
  ];
  if (brand.pale && paleEdge) sections.push(...paleEdgeSections(prefix));
  return sections;
}

/**
 * A thin edge on a pale button, on light only. Custom properties inherit, so it is declared only on
 * elements in the light theme and taken back under data-accent, whose button is not the brand's.
 * The selectors stay as specific as the foundation's, so a theme file's overrides still win.
 */
function paleEdgeSections(prefix: string): string[] {
  const property = `--${prefix}-button-primary-shadow`;
  const usual = depthTokens((name) => `var(--${prefix}-${name})`).find(
    ([name]) => name === "button-primary-shadow",
  )![1];
  const edge = `${property}: inset 0 0 0 1px var(--${prefix}-track-on);`;
  return [
    `[data-theme="light"]:where(:not([data-accent], [data-accent] *)) {\n  ${edge}\n}`,
    `@media (prefers-color-scheme: light) {\n  :root:where(:not([data-accent], [data-theme])) {\n    ${edge}\n  }\n}`,
    `:where([data-accent]) {\n  ${property}: ${usual};\n}`,
  ];
}
