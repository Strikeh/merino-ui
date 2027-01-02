import { apcaLc, formatHex, over, wcagRatio, type Srgb } from "./color.js";
import { accentPresets, type Accent } from "./scales.js";
import { resolveSemantics, themes, toSrgb, type Theme } from "./semantic.js";
import type { Greys } from "./tint.js";

export interface Pair {
  fg: string;
  bg: string;
  /** WCAG 2.2 minimum: 4.5 for text, 3 for non-text indicators. */
  min: 4.5 | 3;
  purpose: string;
  /** Every stack of layers, bottom first, that `bg` is drawn on; `surface` alone when not named. */
  grounds?: ReadonlyArray<readonly string[]>;
}

const text = (fg: string, bg: string, purpose = ""): Pair => ({ fg, bg, min: 4.5, purpose });
const ui = (fg: string, bg: string, purpose = ""): Pair => ({ fg, bg, min: 3, purpose });

/** Where a soft fill is laid: on the page, a card, a sheet and the preview stage. */
const grounds = [["bg"], ["surface"], ["sheet"], ["bg", "stage"]] as const;

const softPairs: readonly Pair[] = [
  text("fg", "fill", "text in a field or a bar"),
  text("fg-muted", "fill", "placeholders and labels on a fill"),
  text("fg", "fill-hover", "Soft button, hovered item"),
  text("fg-muted", "fill-hover", "placeholders and hints under the pointer"),
  ui("border-control", "fill", "checkbox and radio edge on their fill"),
  ui("border-control", "fill-hover", "thumb of a switch that is off, on its track"),
  ui("ring", "fill", "focus indicator on a fill"),
].map((pair) => ({ ...pair, grounds }));

/** Every text and indicator pair the components rely on. */
export const pairs: readonly Pair[] = [
  text("fg", "bg", "body text"),
  text("fg", "surface", "body text on cards"),
  text("fg", "surface-raised"),
  text("fg", "surface-overlay"),
  text("fg", "surface-sunken"),
  text("fg", "surface-hover"),
  text("fg-muted", "bg", "secondary text, placeholders"),
  text("fg-muted", "surface"),
  text("fg-muted", "surface-raised"),
  text("fg-muted", "surface-sunken"),
  text("fg-muted", "surface-hover"),
  ui("fg-subtle", "bg", "icons, meta (non-essential)"),
  ui("fg-subtle", "surface"),
  text("accent-fg", "accent", "label on filled accent"),
  text("accent-fg", "accent-hover"),
  text("accent-fg", "accent-active"),
  text("accent-text", "bg", "links, accent text"),
  text("accent-text", "surface"),
  text("accent-text", "accent-subtle", "text on tinted fill"),
  text("accent-text", "surface-hover"),
  text("fg", "accent-subtle"),
  ui("thumb-on", "track-on", "switch thumb on its filled track"),
  ui("ring", "bg", "focus indicator"),
  ui("ring", "surface"),
  ui("track-on", "surface", "accent mark with no label on it: on state, filled part, line, dot"),
  ui("track-on", "bg"),
  ui("track-on", "surface-raised"),
  ui("track-on", "surface-overlay"),
  ui("border-control", "surface", "hovered field edge, checkbox and radio edge"),
  ui("border-control", "bg"),
  text("danger-fg", "danger"),
  text("success-fg", "success"),
  text("warning-fg", "warning"),
  text("info-fg", "info"),
  text("danger-text", "surface"),
  text("success-text", "surface"),
  text("warning-text", "surface"),
  text("info-text", "surface"),
  text("danger-text", "danger-subtle"),
  text("success-text", "success-subtle"),
  text("warning-text", "warning-subtle"),
  text("info-text", "info-subtle"),
  text("fg", "piece", "the chosen or pressable piece"),
  text("fg-muted", "piece", "key labels"),
  text("fg", "sheet", "settings panel, menu, dialog"),
  text("fg-muted", "sheet"),
  ui("border-control", "sheet"),
  ...softPairs,
];

/** Opaque colours by token name for one theme: alpha tokens are composited over `surface`. */
export type ColorMap = Record<string, Srgb>;

export function flatten(colors: Record<string, Srgb>): ColorMap {
  const surface = colors["surface"];
  if (!surface) throw new Error("A theme needs a `surface` colour");
  return Object.fromEntries(
    Object.entries(colors).map(([name, c]) => [name, c.alpha === 1 ? c : over(c, surface)]),
  );
}

export function builtInColors(theme: Theme, accent: Accent, greys?: Greys): Record<string, Srgb> {
  return Object.fromEntries(
    Object.entries(resolveSemantics(theme, accent, greys)).map(([name, r]) => [name, toSrgb(r)]),
  );
}

export interface PairResult {
  pair: Pair;
  theme: Theme;
  accent: Accent;
  ratio: number;
  lc: number;
  pass: boolean;
  /** The two colours the ratio compares, as hex: see-through ones laid on the worst ground. */
  shown: { fg: string; bg: string };
}

/** The opaque colour a browser shows for `top` over the named layers, bottom first. */
function laid(colors: Record<string, Srgb>, names: readonly string[]): Srgb | undefined {
  let out: Srgb | undefined;
  for (const name of names) {
    const top = colors[name];
    if (!top) return undefined;
    out = out ? over(top, out) : top;
  }
  return out;
}

/**
 * A pair's two opaque colours as drawn, on the ground where they stand closest: the ground built up
 * from its layers, the mark laid on it. `colors` may hold see-through colours.
 */
export function drawn(
  colors: Record<string, Srgb>,
  pair: Pair,
): { fg: Srgb; bg: Srgb; ratio: number } | null {
  const top = colors[pair.fg];
  if (!top) return null;
  let worst: { fg: Srgb; bg: Srgb; ratio: number } | null = null;
  for (const ground of pair.grounds ?? [["surface"]]) {
    const bg = laid(colors, [...ground, pair.bg]);
    if (!bg) return null;
    const fg = over(top, bg);
    const ratio = wcagRatio(fg, bg);
    if (!worst || ratio < worst.ratio) worst = { fg, bg, ratio };
  }
  return worst;
}

export function checkPairs(
  colors: Record<string, Srgb>,
  theme: Theme,
  accent: Accent,
): PairResult[] {
  return pairs.flatMap((pair) => {
    const shown = drawn(colors, pair);
    if (!shown) return [];
    const { fg, bg, ratio } = shown;
    const hexes = { fg: formatHex(fg), bg: formatHex(bg) };
    return [
      { pair, theme, accent, ratio, lc: apcaLc(fg, bg), pass: ratio >= pair.min, shown: hexes },
    ];
  });
}

/** Hues swept in CI: every 5 degrees, plus the named presets. */
export const sweepHues: readonly number[] = [
  ...new Set([
    ...Array.from({ length: 72 }, (_, i) => i * 5),
    ...Object.values(accentPresets).flatMap(({ hue }) => (hue === null ? [] : [hue])),
  ]),
].sort((a, b) => a - b);

/**
 * Every accent the sweep checks: each hue both deep and bright, since a theme file may set any hue
 * on either kind, and the neutral preset.
 */
export const sweepAccents: readonly Accent[] = [
  accentPresets.neutral,
  ...sweepHues.flatMap((hue) => [
    { hue, kind: "deep" as const },
    { hue, kind: "bright" as const },
  ]),
];

export function sweep(accents: readonly Accent[] = sweepAccents): PairResult[] {
  return accents.flatMap((accent) =>
    themes.flatMap((theme) => checkPairs(builtInColors(theme, accent), theme, accent)),
  );
}

/** Lowest WCAG ratio and lowest |APCA Lc| per pair and theme over a sweep. */
export function summarise(results: PairResult[]) {
  const rows = new Map<
    string,
    { pair: Pair; light?: PairResult; dark?: PairResult; lcLight?: number; lcDark?: number }
  >();
  for (const r of results) {
    const key = `${r.pair.fg}|${r.pair.bg}`;
    const row = rows.get(key) ?? { pair: r.pair };
    const worst = r.theme === "light" ? row.light : row.dark;
    if (!worst || r.ratio < worst.ratio) row[r.theme] = r;
    const lcKey = r.theme === "light" ? "lcLight" : "lcDark";
    const current = row[lcKey];
    if (current === undefined || Math.abs(r.lc) < Math.abs(current)) row[lcKey] = r.lc;
    rows.set(key, row);
  }
  return [...rows.values()];
}

const fixed = (n: number | undefined) => (n === undefined ? "-" : n.toFixed(2));

/** Markdown report: the lowest WCAG ratio per pair (gated) and the lowest APCA Lc (reported). */
export function contrastReport(results: PairResult[]): string {
  const failures = results.filter((r) => !r.pass);
  const hues = new Set(results.flatMap((r) => (r.accent.hue === null ? [] : [r.accent.hue]))).size;
  const rows = summarise(results).map(
    (r) =>
      `| \`${r.pair.fg}\` on \`${r.pair.bg}\` | ${r.pair.min}:1 | ${fixed(r.light?.ratio)} | ${fixed(r.dark?.ratio)} | ${fixed(r.lcLight)} | ${fixed(r.lcDark)} |`,
  );
  return [
    "# Contrast report",
    "",
    `Checked ${results.length} pairs (${themes.length} themes, ${hues} accent hues, each deep and bright, and the neutral accent). WCAG 2.2 failures: **${failures.length}**.`,
    "WCAG ratios are gated; APCA Lc is reported only (lowest magnitude per pair).",
    "",
    "| pair | minimum | lowest WCAG light | lowest WCAG dark | lowest Lc light | lowest Lc dark |",
    "| --- | --- | --- | --- | --- | --- |",
    ...rows,
    "",
  ].join("\n");
}
