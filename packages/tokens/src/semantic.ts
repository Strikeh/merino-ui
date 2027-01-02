import { oklchToSrgb, type Oklch, type Srgb } from "./color.js";
import {
  accentScale,
  hueSteps,
  statusScale,
  type Accent,
  type AccentKind,
  type HueStep,
  type NeutralStep,
} from "./scales.js";
import { merinoGreys, type Greys } from "./tint.js";

export const themes = ["light", "dark"] as const;
export type Theme = (typeof themes)[number];

/** `neutral-950`, `accent-600/0.18` (with alpha), `white`, `white/0.07` or `ink/0.05`. */
export type Ref = string;

/**
 * Semantic roles of direction A (Precision): [token, light, dark].
 * Components read these names, never the primitive scales behind them.
 * The accent roles are written here for a deep accent; see `kindRefs`.
 */
export const semanticRefs: ReadonlyArray<readonly [token: string, light: Ref, dark: Ref]> = [
  ["bg", "neutral-0", "neutral-1000"],
  ["surface", "neutral-0", "neutral-950"],
  ["surface-raised", "neutral-0", "neutral-900"],
  ["surface-overlay", "neutral-0", "neutral-900"],
  ["surface-sunken", "neutral-50", "neutral-1000"],
  ["surface-hover", "neutral-100", "neutral-850"],
  ["surface-active", "neutral-200", "neutral-800"],
  ["fg", "neutral-950", "neutral-50"],
  ["fg-muted", "neutral-600", "neutral-400"],
  ["fg-subtle", "neutral-500", "neutral-500"],
  ["fg-disabled", "neutral-400", "neutral-700"],
  ["fg-inverse", "neutral-0", "neutral-1000"],
  ["border-subtle", "neutral-150", "neutral-0/0.06"],
  ["border", "neutral-200", "neutral-0/0.1"],
  ["border-strong", "neutral-300", "neutral-0/0.16"],
  ["border-control", "neutral-550", "neutral-500"],
  // The soft fill that stands where an outline would: bars, fields, code.
  ["fill", "ink/0.05", "white/0.07"],
  // Hover, the track of a switch that is off, the Soft button.
  ["fill-hover", "ink/0.08", "white/0.12"],
  // The bed a preview stands on, quieter on dark so a sheet on it stands out.
  ["stage", "ink/0.05", "white/0.035"],
  // The one raised piece: a chosen segment, the Secondary button, a key label.
  ["piece", "neutral-0", "neutral-800"],
  ["sheet", "neutral-0", "neutral-900"],
  ["hairline", "ink/0.09", "white/0.09"],
  ["accent", "accent-600", "accent-700"],
  ["accent-hover", "accent-700", "accent-600"],
  ["accent-active", "accent-800", "accent-800"],
  ["accent-subtle", "accent-100", "accent-600/0.18"],
  ["accent-subtle-hover", "accent-200", "accent-600/0.26"],
  ["accent-text", "accent-700", "accent-300"],
  ["accent-border", "accent-300", "accent-500/0.45"],
  ["ring", "accent-600", "accent-400"],
  ["track-on", "accent-600", "accent-500"],
  ["track", "neutral-200", "neutral-700"],
  ["thumb", "neutral-0", "neutral-50"],
  // The thumb of a switch that is on, which sits on `track-on` rather than `track`.
  ["thumb-on", "neutral-0", "neutral-50"],
  ["scrim", "neutral-1000/0.2", "neutral-1000/0.4"],
  ["success", "success-600", "success-600"],
  ["success-subtle", "success-100", "success-500/0.16"],
  ["success-text", "success-700", "success-300"],
  ["success-border", "success-300", "success-500/0.4"],
  ["warning", "warning-500", "warning-400"],
  ["warning-subtle", "warning-100", "warning-500/0.16"],
  ["warning-text", "warning-800", "warning-300"],
  ["warning-border", "warning-300", "warning-500/0.4"],
  ["danger", "danger-600", "danger-600"],
  ["danger-subtle", "danger-100", "danger-500/0.16"],
  ["danger-text", "danger-700", "danger-300"],
  ["danger-border", "danger-300", "danger-500/0.4"],
  ["info", "info-600", "info-600"],
  ["info-subtle", "info-100", "info-500/0.16"],
  ["info-text", "info-700", "info-300"],
  ["info-border", "info-300", "info-500/0.4"],
  ["accent-fg", "white", "white"],
  ["success-fg", "white", "white"],
  ["warning-fg", "neutral-1000", "neutral-1000"],
  ["danger-fg", "white", "white"],
  ["info-fg", "white", "white"],
  // What colours code, in Code editor and wherever else code is coloured. Comments and punctuation
  // take fg-muted, which a theme that darkens its greys already keeps readable.
  ["code-keyword", "neutral-950", "neutral-50"],
  ["code-name", "info-700", "info-300"],
  ["code-string", "success-700", "success-300"],
  ["code-number", "warning-800", "warning-300"],
];

export const semanticColorNames = semanticRefs.map(([token]) => token);

type RoleRefs = ReadonlyArray<readonly [token: string, light: Ref, dark: Ref]>;

/** The roles each kind of accent writes differently from a deep one. */
const kindRefs: Record<AccentKind, RoleRefs> = {
  deep: [],
  bright: [
    ["accent", "accent-400", "accent-400"],
    ["accent-hover", "accent-300", "accent-300"],
    ["accent-active", "accent-500", "accent-500"],
    ["accent-fg", "neutral-1000", "neutral-1000"],
    ["track-on", "accent-500", "accent-500"],
  ],
  ink: [
    ["accent", "neutral-950", "neutral-50"],
    ["accent-hover", "neutral-800", "neutral-200"],
    ["accent-active", "neutral-1000", "neutral-300"],
    ["accent-subtle", "neutral-100", "neutral-0/0.1"],
    ["accent-subtle-hover", "neutral-200", "neutral-0/0.16"],
    ["accent-text", "neutral-950", "neutral-50"],
    ["accent-border", "neutral-400", "neutral-0/0.32"],
    ["ring", "neutral-600", "neutral-400"],
    ["track-on", "neutral-950", "neutral-50"],
    ["accent-fg", "neutral-0", "neutral-1000"],
    ["thumb-on", "neutral-0", "neutral-1000"],
  ],
};

/** Every semantic role for one kind of accent. */
export function refsFor(kind: AccentKind): RoleRefs {
  const own = new Map(kindRefs[kind].map((ref) => [ref[0], ref]));
  return semanticRefs.map((ref) => own.get(ref[0]) ?? ref);
}

/** The roles an accent preset sets: every one that reads the accent or differs by kind. */
export const accentRoleNames: ReadonlySet<string> = new Set([
  ...semanticRefs
    .filter(([, light, dark]) => [light, dark].some((ref) => ref.startsWith("accent-")))
    .map(([token]) => token),
  ...Object.values(kindRefs).flatMap((refs) => refs.map(([token]) => token)),
]);

export interface ParsedRef {
  scale: "neutral" | "accent" | "success" | "warning" | "danger" | "info" | "white" | "ink";
  step: number;
  alpha: number;
}

export function parseRef(ref: Ref): ParsedRef {
  const flat = /^(white|ink)(?:\/([\d.]+))?$/.exec(ref);
  if (flat) {
    const scale = flat[1] as "white" | "ink";
    return { scale, step: 0, alpha: flat[2] === undefined ? 1 : Number(flat[2]) };
  }
  const m = /^(neutral|accent|success|warning|danger|info)-(\d+)(?:\/([\d.]+))?$/.exec(ref);
  if (!m) throw new Error(`Unknown colour reference "${ref}"`);
  return {
    scale: m[1] as ParsedRef["scale"],
    step: Number(m[2]),
    alpha: m[3] === undefined ? 1 : Number(m[3]),
  };
}

/** Primitive scales for one accent hue. */
export interface Primitives {
  neutral: Record<NeutralStep, Oklch>;
  ink: Oklch;
  accent: Record<HueStep, Oklch>;
  success: Record<HueStep, Oklch>;
  warning: Record<HueStep, Oklch>;
  danger: Record<HueStep, Oklch>;
  info: Record<HueStep, Oklch>;
}

export function primitivesFor(
  accentHue: number | null,
  { neutral, ink }: Greys = merinoGreys,
): Primitives {
  return {
    neutral,
    ink,
    // A null hue's accent is the greys themselves, tinted ones included.
    accent:
      accentHue === null
        ? (Object.fromEntries(hueSteps.map((s) => [s, neutral[s]])) as Record<HueStep, Oklch>)
        : accentScale(accentHue),
    success: statusScale("success"),
    warning: statusScale("warning"),
    danger: statusScale("danger"),
    info: statusScale("info"),
  };
}

/** One semantic colour as the browser would draw it. */
export interface Resolved {
  oklch: Oklch;
  alpha: number;
}

export function resolveRef(ref: Ref, primitives: Primitives): Resolved {
  const p = parseRef(ref);
  if (p.scale === "white") return { oklch: [1, 0, 0], alpha: p.alpha };
  if (p.scale === "ink") return { oklch: primitives.ink, alpha: p.alpha };
  const scale = primitives[p.scale] as Record<number, Oklch>;
  const oklch = scale[p.step];
  if (!oklch) throw new Error(`No step ${p.step} in the ${p.scale} scale`);
  return { oklch, alpha: p.alpha };
}

/** Every semantic colour of a theme for one accent, from the built-in references. */
export function resolveSemantics(
  theme: Theme,
  accent: Accent,
  greys?: Greys,
): Record<string, Resolved> {
  const primitives = primitivesFor(accent.hue, greys);
  return Object.fromEntries(
    refsFor(accent.kind).map(([token, light, dark]) => [
      token,
      resolveRef(theme === "light" ? light : dark, primitives),
    ]),
  );
}

export const toSrgb = ({ oklch, alpha }: Resolved): Srgb => oklchToSrgb(oklch, alpha);
