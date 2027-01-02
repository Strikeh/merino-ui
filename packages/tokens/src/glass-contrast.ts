import { oklchToSrgb, over, relativeLuminance, wcagRatio, type Srgb } from "./color.js";
import { pairs, sweepAccents, type Pair } from "./contrast.js";
import {
  GLASS_GRAIN,
  glassAccentSteps,
  glassInkTints,
  glassInner,
  glassLayers,
  glassStatuses,
  glassStatusMarkSteps,
  glassStatusSteps,
  glassSteps,
  glassStuck,
  glassStrengths,
  glassTints,
  glassTintStep,
  glassValues,
  type GlassStrength,
  type Layer,
} from "./glass.js";
import { inkColor, neutralScale, type Accent, type NeutralStep, type HueStep } from "./scales.js";
import { primitivesFor, resolveSemantics, themes, toSrgb, type Theme } from "./semantic.js";

type Triple = [number, number, number];

const clamp = (x: number): number => Math.min(1, Math.max(0, x));

const neutral = (step: number): Srgb => oklchToSrgb(neutralScale[step as NeutralStep]);
const white: Srgb = { rgb: [255, 255, 255], alpha: 1 };

const layerColour = ({ colour, alpha }: Layer): Srgb => ({
  ...(colour === "white" ? white : colour === "ink" ? oklchToSrgb(inkColor) : neutral(1000)),
  alpha,
});

/** Each backing and the steps of glassStuck that glass-css.ts writes it with. */
const BACKINGS = {
  stuck: glassStuck.rest,
  "stuck-sunken": glassStuck.sunken,
  "stuck-fill": glassStuck.fill,
  "stuck-fill-hover": glassStuck.fillHover,
  "stuck-hover": glassStuck.hover,
} as const;
type Backing = keyof typeof BACKINGS;
export type Ground = "pane" | Backing;

/** A box of picture colours: the lowest and highest value of each channel, 0 to 1. */
type Box = readonly [Triple, Triple];

/** How far a bound may stand from a colour that is really reached, as a share of a contrast term. */
const SLACK = 0.001;

/**
 * The range of luminance a ground with these layers on it can have over any picture, as bounds that
 * no picture colour passes: a blur mixes the picture's colours, so the whole colour cube counts, with
 * the grain at both of its ends. Every step after the filter is monotone per channel, so a box of
 * colours is bounded by its two extreme outputs, and the boxes are halved until the bounds are tight.
 */
export function groundRange(
  strength: GlassStrength,
  theme: Theme,
  layers: readonly Srgb[] = [],
  ground: Ground = "pane",
): readonly [low: number, high: number] {
  const values = glassValues[strength][theme];
  // Keyed by the values themselves, so a changed table is never answered from the old one.
  const key = JSON.stringify([theme, ground === "pane" ? values : ground, layers]);
  const cached = ranges.get(key);
  if (cached) return cached;

  const tint: Srgb =
    ground === "pane"
      ? { ...neutral(glassSteps.pane[theme]), alpha: values.tint }
      : { ...neutral(BACKINGS[ground][theme]), alpha: glassStuck.alpha };
  const { contrast, saturate: s, brightness } = values;
  const matrix: readonly Triple[] = [
    [0.213 + 0.787 * s, 0.715 - 0.715 * s, 0.072 - 0.072 * s],
    [0.213 - 0.213 * s, 0.715 + 0.285 * s, 0.072 - 0.072 * s],
    [0.213 - 0.213 * s, 0.715 - 0.715 * s, 0.072 + 0.928 * s],
  ];
  /** The lowest (end 0) or highest (end 1) each channel gets to behind the tint, for one box. */
  const behind = (box: Box, end: 0 | 1): Triple => {
    if (ground !== "pane") return [...box[end]];
    const even = box.map((side) => side.map((x) => clamp(contrast * (x - 0.5) + 0.5)));
    return matrix.map((row) => {
      const sum = row.reduce((total, k, i) => total + k * even[k > 0 ? end : 1 - end]![i]!, 0);
      return clamp(clamp(sum) * brightness);
    }) as Triple;
  };
  const luminanceAt = (box: Box, end: 0 | 1): number => {
    const rgb = behind(box, end).map((x) => Math.round(x * 255)) as Triple;
    const speck: Srgb = { rgb: end ? [255, 255, 255] : [0, 0, 0], alpha: GLASS_GRAIN };
    const base = over(speck, over(tint, { rgb, alpha: 1 }));
    return relativeLuminance(layers.reduce((bg, layer) => over(layer, bg), base));
  };

  const cube: Box = [
    [0, 0, 0],
    [1, 1, 1],
  ];
  const bound = (end: 0 | 1): number => {
    const sign = end ? 1 : -1;
    const better = (a: number, b: number) => sign * (a - b) > 0;
    let reached = end ? 0 : 1;
    const open: { box: Box; limit: number }[] = [];
    const add = (box: Box) => {
      const middle = box[0].map((x, i) => (x + box[1][i]!) / 2) as Triple;
      for (const point of [box[0], middle, box[1]]) {
        const found = luminanceAt([point, point], end);
        if (better(found, reached)) reached = found;
      }
      const limit = luminanceAt(box, end);
      // Kept in order, the loosest bound last.
      let from = 0;
      let to = open.length;
      while (from < to) {
        const half = (from + to) >> 1;
        if (better(limit, open[half]!.limit)) to = half;
        else from = half + 1;
      }
      open.splice(from, 0, { box, limit });
    };
    add(cube);
    for (let split = 0; split < 20000; split += 1) {
      const { box, limit } = open[open.length - 1]!;
      if (sign * (limit - reached) <= SLACK * (reached + 0.05)) return limit;
      open.pop();
      const widths = box[0].map((x, i) => box[1][i]! - x);
      const side = widths.indexOf(Math.max(...widths));
      const cut = box[0][side]! + widths[side]! / 2;
      add([box[0], box[1].map((x, i) => (i === side ? cut : x)) as Triple]);
      add([box[0].map((x, i) => (i === side ? cut : x)) as Triple, box[1]]);
    }
    // Still a true bound, only a looser one.
    return open[open.length - 1]!.limit;
  };

  const range = [bound(0), bound(1)] as const;
  ranges.set(key, range);
  return range;
}

const ranges = new Map<string, readonly [number, number]>();

/** The colours of text and marks on glass; a fill that carries its own label stays as on solid. */
export function glassColours(
  strength: GlassStrength,
  theme: Theme,
  accent: Accent,
): Record<string, Srgb> {
  const values = glassValues[strength][theme];
  const scales = primitivesFor(accent.hue);
  const step = (name: "accent" | (typeof glassStatuses)[number], at: number): Srgb =>
    oklchToSrgb(scales[name][at as HueStep]);
  const status = glassStatusSteps[theme];
  const muted = neutral(values.muted);
  const solid = resolveSemantics(theme, accent);
  const tint = (name: "accent-subtle" | "accent-subtle-hover"): Srgb => ({
    ...step("accent", glassTintStep),
    alpha: glassTints[name],
  });
  return {
    ...Object.fromEntries(Object.entries(solid).map(([name, r]) => [name, toSrgb(r)])),
    "fg-muted": muted,
    "fg-subtle": muted,
    inner: layerColour(glassLayers[theme][glassInner[theme]]),
    "border-control": neutral(values.line),
    ring: neutral(glassSteps.ring[theme]),
    "track-on": step("accent", glassAccentSteps.mark[theme]),
    "accent-text": step("accent", glassAccentSteps.text[theme]),
    "thumb-on": neutral(glassSteps.thumbOn[theme]),
    "danger-text": hex(values.danger),
    "success-text": step("success", status),
    "warning-text": step("warning", status),
    "info-text": step("info", status),
    "code-name": step("info", status),
    "code-string": step("success", status),
    "code-number": step("warning", status),
    ...Object.fromEntries(
      glassStatuses.map((name) => [`${name}-mark`, step(name, glassStatusMarkSteps[theme])]),
    ),
    piece: { ...white, alpha: values.piece },
    tile: layerColour(glassLayers[theme].tile),
    fill: layerColour(glassLayers[theme].fill),
    "fill-hover": layerColour(glassLayers[theme]["fill-hover"]),
    "fill-active": layerColour(glassLayers[theme]["fill-active"]),
    ...(theme === "light" && {
      "accent-subtle": tint("accent-subtle"),
      "accent-subtle-hover": tint("accent-subtle-hover"),
      track: { ...oklchToSrgb(inkColor), alpha: glassTints.track },
    }),
    ...(theme === "dark" &&
      accent.kind === "ink" && {
        "accent-subtle": { ...white, alpha: glassInkTints["accent-subtle"] },
        "accent-subtle-hover": { ...white, alpha: glassInkTints["accent-subtle-hover"] },
      }),
  };
}

const hex = (value: string): Srgb => ({
  rgb: [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16)) as unknown as Triple,
  alpha: 1,
});

/** The layers each surface token stands for on a pane: its own, alone or on an inner tile. */
const onPane: Record<string, string | undefined> = {
  bg: undefined,
  surface: undefined,
  "surface-raised": undefined,
  "surface-overlay": undefined,
  sheet: undefined,
  "surface-sunken": "fill",
  fill: "fill",
  "surface-hover": "fill-hover",
  "surface-active": "fill-active",
  "fill-hover": "fill-hover",
  piece: "piece",
  "accent-subtle": "accent-subtle",
  "accent-subtle-hover": "accent-subtle-hover",
  track: "track",
  "success-subtle": "success-subtle",
  "warning-subtle": "warning-subtle",
  "danger-subtle": "danger-subtle",
  "info-subtle": "info-subtle",
};

/** Every pair of the solid sweep whose ground is see-through on glass, or whose colours change. */
export const glassPairs: readonly Pair[] = [
  ...pairs.filter((pair) => pair.bg in onPane || pair.bg === "track-on"),
  // A pressed card holds its words as a hovered one does.
  ...pairs
    .filter((pair) => pair.bg === "surface-hover")
    .map((pair) => ({ ...pair, bg: "surface-active" })),
  { fg: "track-on", bg: "track", min: 3, purpose: "filled part on its empty track" },
  ...glassStatuses.flatMap((name) =>
    ["surface", "surface-sunken", "surface-hover"].map((bg): Pair => ({
      fg: `${name}-mark`,
      bg,
      min: 3,
      purpose: "status mark with no label",
    })),
  ),
];

/** The words on a selected row and under the pointer there, where glass tints the row itself. */
export const glassTintPairs: readonly Pair[] = (
  [
    ["fg-muted", "accent-subtle"],
    ["fg", "accent-subtle-hover"],
    ["fg-muted", "accent-subtle-hover"],
    ["accent-text", "accent-subtle-hover"],
  ] as const
).map(([fg, bg]) => ({ fg, bg, min: 4.5, purpose: "words on a selected row" }));

const QUIET = new Set(["fg-muted", "fg-subtle"]);

/**
 * What a pair is drawn on, bottom first: layers on the pane, where `inner` is a panel inside the
 * panel, or an opaque backing named first and the layers on that.
 */
export function glassStacks(pair: Pair): readonly (readonly string[])[] {
  const own = onPane[pair.bg];
  const onStuck = (layers: readonly string[]) => ["stuck", ...layers];
  if (own === undefined) {
    const layers = [[], ["tile"], ["inner"], ["inner", "tile"]];
    return [...layers, onStuck([]), onStuck(["tile"])];
  }
  // A pinned cell under the pointer has a backing of its own.
  const pinned = own === "fill-hover" || own === "fill-active" ? [["stuck-hover"]] : [];
  // Grey text never sits on two stacked tiles, and a raised piece on a tile is two.
  if (own === "piece" && QUIET.has(pair.fg))
    return [["piece"], ["inner", "piece"], onStuck(["piece"])];
  // Sunken ground is a backing itself inside a cover or a pinned cell, the two fills inside a cover.
  const backed =
    pair.bg === "surface-sunken" || pair.bg === "fill" || pair.bg === "fill-hover"
      ? [[`stuck-${pair.bg.replace("surface-", "")}`]]
      : [];
  return [[own], ["tile", own], ["inner", own], onStuck([own]), ...pinned, ...backed];
}

export interface GlassResult {
  pair: Pair;
  theme: Theme;
  accent: Accent;
  strength: GlassStrength;
  ratio: number;
  pass: boolean;
}

/** The lowest ratio of one pair on one kind of glass, over every picture colour. */
export function glassRatio(
  colours: Record<string, Srgb>,
  pair: Pair,
  strength: GlassStrength,
  theme: Theme,
): number {
  const colour = (name: string): Srgb => {
    const found = colours[name];
    if (!found) throw new Error(`No colour ${name}`);
    return found;
  };
  // A filled track is opaque, so no picture reaches the thumb on it.
  if (pair.bg === "track-on") {
    const bg = colour("track-on");
    return wcagRatio(over(colour(pair.fg), bg), bg);
  }
  const fg = colour(pair.fg);
  if (fg.alpha !== 1) throw new Error(`${pair.fg} is see-through, which the bound does not read`);
  const front = relativeLuminance(fg);
  let worst = Infinity;
  for (const stack of glassStacks(pair)) {
    const ground = stack[0]?.startsWith("stuck") ? (stack[0] as Backing) : "pane";
    const above = (ground === "pane" ? stack : stack.slice(1)).map(colour);
    const [low, high] = groundRange(strength, theme, above, ground);
    // Every lightness between the two is reached, the text's own included.
    const bg = Math.min(high, Math.max(low, front));
    worst = Math.min(worst, (Math.max(front, bg) + 0.05) / (Math.min(front, bg) + 0.05));
  }
  return worst;
}

/** Markdown for the contrast report: the lowest ratio of each pair on glass, per theme. */
export function glassReport(results: readonly GlassResult[]): string {
  const rows = new Map<string, Partial<Record<Theme, number>> & { min: number }>();
  for (const { pair, theme, ratio } of results) {
    const name = `\`${pair.fg}\` on \`${pair.bg}\``;
    const row = rows.get(name) ?? { min: pair.min };
    row[theme] = Math.min(row[theme] ?? Infinity, ratio);
    rows.set(name, row);
  }
  // Rounded down, so a ratio just under its minimum never reads as meeting it.
  const fixed = (ratio = NaN) => (Math.floor(ratio * 100) / 100).toFixed(2);
  return [
    "## Glass",
    "",
    `Checked ${results.length} pairs over every picture colour, at each strength. WCAG 2.2 failures: **${results.filter((r) => !r.pass).length}**.`,
    "",
    "| pair | minimum | lowest WCAG light | lowest WCAG dark |",
    "| --- | --- | --- | --- |",
    ...[...rows].map(
      ([name, row]) => `| ${name} | ${row.min}:1 | ${fixed(row.light)} | ${fixed(row.dark)} |`,
    ),
    "",
  ].join("\n");
}

/**
 * The lowest ratio of every pair, over every strength, theme and accent. A pair with the same colours
 * is measured once.
 */
export function glassSweep(accents: readonly Accent[] = sweepAccents): GlassResult[] {
  return glassStrengths.flatMap((strength) =>
    themes.flatMap((theme) => {
      const known = new Map<string, number>();
      return accents.flatMap((accent) => {
        const colours = glassColours(strength, theme, accent);
        return [...glassPairs, ...glassTintPairs].map((pair) => {
          const key = [pair.fg, pair.bg]
            .map((name) => `${name}:${JSON.stringify(colours[name] ?? null)}`)
            .join(" ");
          const ratio = known.get(key) ?? glassRatio(colours, pair, strength, theme);
          known.set(key, ratio);
          return { pair, theme, accent, strength, ratio, pass: ratio >= pair.min };
        });
      });
    }),
  );
}
