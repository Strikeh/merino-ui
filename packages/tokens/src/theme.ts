import { z } from "zod";
import { brandColors, brandRule, brandSections, brandAccent, type Brand } from "./brand-rule.js";
import { formatOklch, oklchToSrgb, parseColor, type Oklch, type Srgb } from "./color.js";
import {
  builtInColors,
  checkPairs,
  drawn,
  pairs,
  sweepAccents,
  type PairResult,
} from "./contrast.js";
import {
  DEFAULT_PREFIX,
  feelLines,
  feelMemoryLines,
  motionSwitchBlocks,
  presetLines,
  scaleLines,
  themeDeclarations,
  type CssOptions,
} from "./css.js";
import {
  densities,
  densityTokens,
  motionFeels,
  motionTokens,
  openCloseTokens,
  defaultMotionFeel,
  radiusMax,
  radiusMin,
  radiusScale,
  reducedMotionTokens,
  RADIUS_FULL,
  shapeTokens,
  typography,
} from "./foundation.js";
import {
  accentPresets,
  DEFAULT_ACCENT,
  hueSteps,
  neutralScale,
  neutralSteps,
  type Accent,
  type AccentPreset,
  type HueStep,
  type NeutralStep,
} from "./scales.js";
import {
  accentRoleNames,
  primitivesFor,
  refsFor,
  semanticColorNames,
  semanticRefs,
  themes,
  type Theme,
} from "./semantic.js";
import { merinoGreys, tintedGreys, tintHue, type Greys, type Tint } from "./tint.js";

const overrides = z.record(z.string(), z.string().trim().min(1));

export const themeSchema = z.strictObject({
  $schema: z.string().optional(),
  /** Accent hue 0-359; wins over `accent`, which still says whether it fills deep or bright. */
  accentHue: z.number().min(0).lt(360).optional(),
  accent: z.enum(Object.keys(accentPresets) as [AccentPreset]).optional(),
  /** A brand colour: the main button is this colour itself. Stands alone, without `accent` or `accentHue`. */
  accentColor: z
    .string()
    .regex(/^#(?:[\da-fA-F]{3}){1,2}$/)
    .optional(),
  /** Gives the greys and soft fills another hue; their lightness stays Merino's. */
  tint: z
    .strictObject({
      hue: z.union([z.number().min(0).lt(360), z.literal("accent")]),
      strength: z.number().min(0).max(4),
      fallbackHue: z.number().min(0).lt(360).optional(),
    })
    .optional(),
  radius: z.number().int().min(radiusMin).max(radiusMax).optional(),
  density: z.enum(densities).optional(),
  /** The default feel of motion; data-motion-feel on an ancestor wins, reduced motion wins over both. */
  motionFeel: z.enum(motionFeels).optional(),
  fonts: z
    .strictObject({
      sans: z.string().trim().min(1).optional(),
      display: z.string().trim().min(1).optional(),
      mono: z.string().trim().min(1).optional(),
    })
    .optional(),
  /** Semantic token or component hook name (without prefix) to a CSS value, per theme. */
  overrides: z.strictObject({ light: overrides.optional(), dark: overrides.optional() }).optional(),
});
export type ThemeInput = z.input<typeof themeSchema>;

/** Names a theme may override: semantic colours, depth tokens and hooks, type and motion tokens. */
export function overridableTokens(): ReadonlySet<string> {
  const names = new Set<string>(semanticColorNames);
  for (const d of themeDeclarations("light")) names.add(d.name);
  for (const k of Object.keys(typography)) names.add(k);
  for (const k of Object.keys(motionTokens)) names.add(k);
  for (const k of Object.keys(openCloseTokens(defaultMotionFeel, "full"))) names.add(k);
  for (const k of Object.keys(densityTokens.compact)) names.add(k);
  for (const k of Object.keys(shapeTokens)) names.add(k);
  return names;
}

/** The motion tokens reduced motion gives a value of its own, each with that value. */
function reducedValues(): ReadonlyMap<string, string> {
  const own = Object.entries(reducedMotionTokens).filter(
    ([name, value]) => value !== motionTokens[name as keyof typeof motionTokens],
  );
  return new Map([
    ...own,
    // Zero in both, and still not a theme's to add under reduced motion: it holds a height back.
    ["fold-wait", reducedMotionTokens["fold-wait"]],
    ...Object.entries(openCloseTokens(defaultMotionFeel, "reduced")),
  ]);
}

export interface ThemeBuild {
  css: string;
  /** Problems that do not stop the build: a pair under its contrast minimum, a value that cannot be checked. */
  warnings: string[];
}

/** The accent a theme file sets, or undefined when it leaves the foundation's. */
function themeAccent({ accent, accentHue }: z.output<typeof themeSchema>): Accent | undefined {
  const preset = accent ? accentPresets[accent] : undefined;
  if (accentHue === undefined) return preset;
  return { hue: accentHue, kind: preset && preset.kind !== "ink" ? preset.kind : "deep" };
}

const UNSAFE_VALUE = /[;{}]|\/\*|\*\//;

/** What a theme is drawn with: an accent, and the brand it came from when the file names a colour. */
export interface Colouring {
  accent: Accent;
  brand?: Brand;
}

type Parsed = z.output<typeof themeSchema>;

/** The accent marks that may take a deeper step of their scale on a tinted light page. */
const MARKS = ["track-on", "ring", "accent-text"] as const;
export type Marks = Partial<Record<(typeof MARKS)[number], HueStep>>;

const greysFor = (tint: Tint | undefined, hue: number | null): Greys =>
  tint ? tintedGreys(tintHue(tint, hue), tint.strength) : merinoGreys;

const ownHue = ({ accent, brand }: Colouring): number | null =>
  brand ? brandAccent(brand).hue : accent.hue;

/** The hues the greys can take: a part with its own accent sits on the root's greys, whatever its hue. */
const greyHues = (tint: Tint, colouring: Colouring): (number | null)[] => [
  ...new Set(
    tint.hue === "accent"
      ? [ownHue(colouring), ...Object.values(accentPresets).map(({ hue }) => hue)]
      : [ownHue(colouring)],
  ),
];

/**
 * The ink's share of the light hover fill: Merino's, or a thinner layer where a strong tint's muted
 * text would fall under its minimum on it.
 */
function hoverShare(tint: Tint, hues: readonly (number | null)[]): number {
  const pair = pairs.find((p) => p.fg === "fg-muted" && p.bg === "fill-hover")!;
  const passes = (share: number) =>
    hues.every((hue) => {
      const greys = greysFor(tint, hue);
      // The pair reads greys alone, so the ink accent, which fits no scale of its own, serves all.
      const colors = builtInColors("light", accentPresets.neutral, greys);
      const tried = { ...colors, "fill-hover": oklchToSrgb(greys.ink, share) };
      return drawn(tried, pair)!.ratio >= pair.min;
    });
  return [0.08, 0.075, 0.07].find(passes) ?? 0.07;
}

/** What a file's root settles for everything drawn in it: the hues its greys take and the hover fill. */
interface Root {
  hues: readonly (number | null)[];
  share: number;
}

function rootOf(tint: Tint | undefined, file: Colouring): Root {
  const hues = tint ? greyHues(tint, file) : [];
  return { hues, share: tint ? hoverShare(tint, hues) : 0 };
}

/** What a theme file's own root is drawn with. */
function colouringOf(theme: Parsed): Colouring {
  if (theme.accentColor === undefined) {
    return { accent: themeAccent(theme) ?? accentPresets[DEFAULT_ACCENT] };
  }
  const brand = brandRule(theme.accentColor);
  return { accent: brandAccent(brand), brand };
}

/**
 * The inks that lie on an accent fill and read a grey. The accent steps were fitted against Merino's,
 * so a tint leaves these: its own near-white and near-black can fall under the minimum there.
 */
const accentInks = (kind: Accent["kind"]) =>
  refsFor(kind)
    .filter(([token]) => token === "thumb-on" || token === "accent-fg")
    .flatMap(([token, light, dark]) =>
      (
        [
          ["light", light],
          ["dark", dark],
        ] as const
      ).flatMap(([mode, ref]) =>
        // neutral-0 is white under any tint, and a brand's own white label is written over it.
        ref.startsWith("neutral-") && ref !== "neutral-0"
          ? [{ mode, token, color: neutralScale[Number(ref.split("-")[1]) as NeutralStep] }]
          : [],
      ),
    );

/** A theme file's accent roles lose to a `data-accent` under a `data-theme`: the preset's are drawn. */
function presetWins(theme: Parsed): Parsed {
  const kept = (mode: Theme) =>
    Object.fromEntries(
      Object.entries(theme.overrides?.[mode] ?? {}).filter(([name]) => !accentRoleNames.has(name)),
    );
  return { ...theme, overrides: { light: kept("light"), dark: kept("dark") } };
}

/**
 * An override as a colour: a literal, or one of the colour variables this build writes that a tint
 * moves, whole or as a see-through layer of it. Anything else cannot be measured.
 */
function overrideColor(
  value: string,
  written: ReadonlyMap<string, Oklch>,
  prefix: string,
): Srgb | undefined {
  const literal = parseColor(value);
  if (literal) return literal.srgb;
  const name = `var\\(--${prefix}-([a-z0-9-]+)\\)`;
  const read = new RegExp(
    `^(?:${name}|color-mix\\(in oklch, ${name} (\\d+(?:\\.\\d+)?)%, transparent\\))$`,
  ).exec(value);
  if (!read) return undefined;
  const share = read[3] === undefined ? 1 : Number(read[3]) / 100;
  // A browser drops a mix over 100%.
  if (share > 1) return undefined;
  const oklch = written.get(read[1] ?? read[2]!);
  return oklch && oklchToSrgb(oklch, share);
}

/** `--tint-ink` is written for a tinted file only; the scales always are. */
function writtenColors(theme: Parsed, colouring: Colouring, greys: Greys): Map<string, Oklch> {
  const accent = colouring.brand?.scale ?? primitivesFor(colouring.accent.hue, greys).accent;
  return new Map<string, Oklch>([
    ...neutralSteps.map((s) => [`neutral-${s}`, greys.neutral[s]] as const),
    ...hueSteps.map((s) => [`accent-${s}`, accent[s]] as const),
    ...(theme.tint ? [["tint-ink", greys.ink] as const] : []),
  ]);
}

/** One theme's colours as the file draws them, before any mark takes a deeper step. */
function fileColors(
  theme: Parsed,
  mode: Theme,
  colouring: Colouring,
  greys: Greys,
  share: number,
  prefix: string,
) {
  const { accent, brand } = colouring;
  const colors = brand ? brandColors(brand, mode, greys) : builtInColors(mode, accent, greys);
  if (theme.tint) {
    for (const ink of accentInks(brand?.kind ?? accent.kind)) {
      if (ink.mode === mode) colors[ink.token] = oklchToSrgb(ink.color);
    }
    if (mode === "light") {
      colors["fill-hover"] = oklchToSrgb(greys.ink, share);
    }
  }
  const unchecked: [name: string, value: string][] = [];
  const written = writtenColors(theme, colouring, greys);
  for (const [name, value] of Object.entries(theme.overrides?.[mode] ?? {})) {
    if (!semanticColorNames.includes(name)) continue;
    const color = overrideColor(value, written, prefix);
    if (color) colors[name] = color;
    else unchecked.push([name, value]);
  }
  return { colors, unchecked };
}

/**
 * A tint makes the light page darker or warmer than the one the accent's steps were set on, so a mark
 * that no longer passes there takes the next step that does. The page's greys follow the accent on
 * the root only, so a part with its own accent has to pass on every hue's greys.
 */
function deeperMarks(theme: Parsed, colouring: Colouring, root: Root, prefix: string): Marks {
  const { tint } = theme;
  const { accent, brand } = colouring;
  const kind = brand?.kind ?? accent.kind;
  if (!tint || kind === "ink") return {};
  const grounds = [...new Set([ownHue(colouring), ...root.hues])].map(
    (hue) => fileColors(theme, "light", colouring, greysFor(tint, hue), root.share, prefix).colors,
  );
  // An ink accent, the only one whose scale follows the greys, has left above.
  const scale = brand?.scale ?? primitivesFor(accent.hue).accent;
  const marks: Marks = {};
  for (const role of MARKS) {
    if (theme.overrides?.light?.[role] !== undefined) continue;
    const relevant = pairs.filter((pair) => pair.fg === role || pair.bg === role);
    const passes = (color?: Srgb) =>
      grounds.every((colors) => {
        const tried = color ? { ...colors, [role]: color } : colors;
        return relevant.every((pair) => (drawn(tried, pair)?.ratio ?? pair.min) >= pair.min);
      });
    if (passes()) continue;
    const ref = refsFor(kind).find(([token]) => token === role)![1];
    const usual = Number(ref.split("-")[1]) as HueStep;
    const step = hueSteps.find((s) => s >= usual && passes(oklchToSrgb(scale[s])));
    if (step) marks[role] = step;
  }
  return marks;
}

/** Every colour of one theme as the built file draws it, on the greys of `hue`. */
function themeColors(
  theme: Parsed,
  mode: Theme,
  colouring: Colouring,
  root: Root,
  prefix: string = DEFAULT_PREFIX,
  hue: number | null = ownHue(colouring),
) {
  const greys = greysFor(theme.tint, hue);
  const { colors, unchecked } = fileColors(theme, mode, colouring, greys, root.share, prefix);
  const marks = mode === "light" ? deeperMarks(theme, colouring, root, prefix) : {};
  if (Object.keys(marks).length > 0) {
    const scale = colouring.brand?.scale ?? primitivesFor(colouring.accent.hue).accent;
    for (const role of MARKS) {
      const step = marks[role];
      if (step) colors[role] = oklchToSrgb(scale[step]);
    }
  }
  return { colors, unchecked, marks };
}

/**
 * Every contrast pair of a theme file with each colour a person can put on it: every accent the
 * foundation sweeps and each of the brand colours given, in both themes. The file's own colour keys
 * are left out, since each case sets its own.
 */
export function sweepTheme(input: unknown, brandColours: readonly string[] = []): PairResult[] {
  const parsed = themeSchema.parse(input);
  const colourings: Colouring[] = [
    ...sweepAccents.map((accent) => ({ accent })),
    ...brandColours.map((hex) => {
      const brand = brandRule(hex);
      return { accent: brandAccent(brand), brand };
    }),
  ];
  const drawnWith = colourings.map((colouring) => ({
    theme: parsed,
    colouring,
    root: rootOf(parsed.tint, colouring),
    hue: ownHue(colouring),
  }));
  // A preset chosen with `data-accent` draws its own roles: on its own greys where the whole page
  // wears it, and on the file's where only a part does.
  const file = colouringOf(parsed);
  const bare = presetWins(parsed);
  const root = rootOf(parsed.tint, file);
  for (const accent of Object.values(accentPresets)) {
    for (const hue of new Set([accent.hue, ownHue(file)])) {
      drawnWith.push({ theme: bare, colouring: { accent }, root, hue });
    }
  }
  return drawnWith.flatMap(({ theme, colouring, root, hue }) =>
    themes.flatMap((mode) =>
      checkPairs(
        themeColors(theme, mode, colouring, root, DEFAULT_PREFIX, hue).colors,
        mode,
        colouring.accent,
      ),
    ),
  );
}

/** The CSS of a tint: the greys, the ink of the soft fills and, for bright accents, deeper marks. */
function tintSections(theme: Parsed, file: Colouring, root: Root, prefix: string): string[] {
  const { tint } = theme;
  if (!tint) return [];
  const line = (name: string, value: string) => `  --${prefix}-${name}: ${value};`;
  const block = (selectors: string, lines: string[]) => `${selectors} {\n${lines.join("\n")}\n}`;
  const greyLines = (greys: Greys) => [
    ...neutralSteps.map((s) => line(`neutral-${s}`, formatOklch(greys.neutral[s]))),
    line("tint-ink", formatOklch(greys.ink)),
  ];
  const sections = [block(":root", greyLines(greysFor(tint, ownHue(file))))];

  // Default's accent scale is the grey scale, which the foundation writes out as colours of its own.
  const plain = greysFor(tint, null).neutral;
  const isDefault = !file.brand && file.accent.hue === null;
  sections.push(
    block(
      `${isDefault ? ":root:not([data-accent]),\n" : ""}[data-accent="neutral"]`,
      hueSteps.map((s) => line(`accent-${s}`, formatOklch(plain[s]))),
    ),
  );
  if (tint.hue === "accent") {
    for (const [name, { hue }] of Object.entries(accentPresets)) {
      sections.push(block(`:root[data-accent="${name}"]`, greyLines(greysFor(tint, hue))));
    }
  }

  // The foundation writes these fills with Merino's ink; written again so that they take the tint's.
  const fills = semanticRefs.flatMap(([token, light]) => {
    const alpha = /^ink\/([\d.]+)$/.exec(light)?.[1];
    if (!alpha) return [];
    const share = token === "fill-hover" ? root.share : Number(alpha);
    const percent = Math.round(share * 1000) / 10;
    return [
      [token, `color-mix(in oklch, var(--${prefix}-tint-ink) ${percent}%, transparent)`] as const,
    ];
  });
  // Not an explicitly dark root, and weighing no more than `:root`, so that the foundation's rule for
  // a system in the dark scheme still wins.
  const lightRoot = ':root:where(:not([data-theme="dark"])),\n[data-theme="light"]';
  sections.push(
    block(
      lightRoot,
      fills.filter(([token]) => token !== "hairline").map(([token, v]) => line(token, v)),
    ),
  );
  // A system that asks for more contrast keeps the full line the foundation gives it.
  sections.push(
    `@media not (prefers-contrast: more) {\n${block(
      lightRoot,
      fills.filter(([token]) => token === "hairline").map(([token, v]) => line(token, v)),
    )}\n}`,
  );

  const markLines = (marks: Marks) =>
    Object.entries(marks).map(([role, step]) =>
      line(`preset-light-${role}`, `var(--${prefix}-accent-${step})`),
    );
  const inkLines = (kind: Accent["kind"]) =>
    accentInks(kind).map(({ mode, token, color }) =>
      line(`preset-${mode}-${token}`, formatOklch(color)),
    );
  sections.push(
    block(":root:not([data-accent])", [
      ...markLines(deeperMarks(theme, file, root, prefix)),
      ...inkLines(file.brand?.kind ?? file.accent.kind),
    ]),
  );
  const selected = presetWins(theme);
  for (const [name, accent] of Object.entries(accentPresets)) {
    const lines = [
      ...markLines(deeperMarks(selected, { accent }, root, prefix)),
      ...inkLines(accent.kind),
    ];
    if (lines.length > 0) sections.push(block(`[data-accent="${name}"]`, lines));
  }
  return sections;
}

/** A light value is written on `:root`, so a colour set for one theme only would show in the other. */
function refuseOneTheme(theme: Parsed): void {
  const perTheme = new Set(themeDeclarations("light").map((d) => d.name));
  for (const [mode, other] of [themes, [...themes].reverse()] as [Theme, Theme][]) {
    for (const name of Object.keys(theme.overrides?.[mode] ?? {})) {
      if (perTheme.has(name) && theme.overrides?.[other]?.[name] === undefined) {
        throw new Error(
          `"${name}" is set in overrides.${mode} only; set it in overrides.${other} too. ` +
            "A light value is written on :root, so it would also show in dark.",
        );
      }
    }
  }
}

export function buildThemeCss(input: unknown, options: CssOptions = {}): ThemeBuild {
  const prefix = options.prefix ?? DEFAULT_PREFIX;
  const theme = themeSchema.parse(input);
  const known = overridableTokens();
  const warnings: string[] = [];
  const accent = themeAccent(theme);
  if (theme.accentColor !== undefined && accent) {
    throw new Error("Set accentColor or accent/accentHue, not both");
  }
  const file = colouringOf(theme);
  const { brand } = file;

  for (const mode of themes) {
    for (const [name, value] of Object.entries(theme.overrides?.[mode] ?? {})) {
      if (!known.has(name)) throw new Error(`Unknown token "${name}" in overrides.${mode}`);
      if (UNSAFE_VALUE.test(value)) {
        throw new Error(
          `Value of "${name}" in overrides.${mode} may not contain ; { } or comments`,
        );
      }
    }
  }

  refuseOneTheme(theme);

  const line = (name: string, value: string) => `  --${prefix}-${name}: ${value};`;
  const sections: string[] = [
    `/* ${prefix} theme. Generated by @merino-ui/tokens from a theme JSON file. */`,
  ];

  if (accent) {
    const lines = [...scaleLines(prefix, accent.hue), ...presetLines(prefix, accent.kind)];
    sections.push(`:root:not([data-accent]) {\n${lines.join("\n")}\n}`);
  }
  if (brand) {
    const paleEdge = theme.overrides?.light?.["button-primary-shadow"] === undefined;
    sections.push(...brandSections(brand, prefix, { paleEdge }));
  }
  const root = rootOf(theme.tint, file);
  sections.push(...tintSections(theme, file, root, prefix));
  if (theme.radius !== undefined) {
    const lines = Object.entries(radiusScale(theme.radius)).map(([k, n]) => line(k, `${n}px`));
    lines.push(line("radius-full", RADIUS_FULL));
    sections.push(`:root:not([data-radius]) {\n${lines.join("\n")}\n}`);
  }
  if (theme.density) {
    const lines = Object.entries(densityTokens[theme.density]).map(([k, n]) => line(k, `${n}px`));
    sections.push(`:root:not([data-density]) {\n${lines.join("\n")}\n}`);
  }
  if (theme.motionFeel && theme.motionFeel !== "calm") {
    const feel = theme.motionFeel;
    // Same specificity as the reduced rule below it, which comes later and so wins while the system asks for less motion.
    sections.push(
      `:root:not([data-motion-feel]) {\n${feelMemoryLines(prefix, feel).join("\n")}\n}`,
      `:root:not([data-motion-feel]):not([data-motion="reduced"]) {\n${feelLines(prefix, feel, "full").join("\n")}\n}`,
      `@media (prefers-reduced-motion: reduce) {\n  :root:not([data-motion-feel]):not([data-motion]) {\n${feelLines(
        prefix,
        feel,
        "reduced",
      )
        .map((l) => `  ${l}`)
        .join("\n")}\n  }\n}`,
    );
  }
  if (theme.fonts) {
    const lines = Object.entries(theme.fonts).map(([k, val]) =>
      line(k === "sans" ? "font-sans" : k === "display" ? "font-display" : "font-mono", val),
    );
    sections.push(`:root {\n${lines.join("\n")}\n}`);
  }
  const media = (query: string, rules: string) =>
    `@media (${query}) {\n${rules
      .split("\n")
      .map((l) => `  ${l}`)
      .join("\n")}\n}`;
  const rule = (selectors: string[], entries: [string, string][]) =>
    `${selectors.join(",\n")} {\n${entries.map(([k, val]) => line(k, val)).join("\n")}\n}`;
  // Reduced motion is not overridable: what it changes takes the override only where motion is full,
  // read from the switches the foundation sets on each data-motion.
  const reduced = reducedValues();
  const block = (selectors: string[], mode: Theme) => {
    const entries = new Map(Object.entries(theme.overrides?.[mode] ?? {}));
    // The shorthand was resolved where the foundation declares it, so an element that changes one of
    // its parts has to say it again.
    for (const shorthand of ["open-fold", "close-fold"]) {
      if (entries.has(shorthand)) continue;
      if (entries.has(`${shorthand}-time`) || entries.has(`${shorthand}-ease`)) {
        entries.set(
          shorthand,
          `var(--${prefix}-${shorthand}-time) var(--${prefix}-${shorthand}-ease)`,
        );
      }
    }
    const values: [string, string][] = [...entries].map(([name, value]) => {
      const still = reduced.get(name);
      return [
        name,
        still === undefined
          ? value
          : `var(--${prefix}-on-full-motion, ${value}) var(--${prefix}-on-reduced-motion, ${still.replaceAll("--merino-", `--${prefix}-`)})`,
      ];
    });
    return values.length > 0 ? rule(selectors, values) : null;
  };
  const overridden = themes.flatMap((mode) => Object.keys(theme.overrides?.[mode] ?? {}));
  if (overridden.some((name) => reduced.has(name))) sections.push(...motionSwitchBlocks(prefix));
  const light = block([":root", '[data-theme="light"]'], "light");
  const dark = block(['[data-theme="dark"]'], "dark");
  const systemDark = block([":root:not([data-theme])"], "dark");
  if (light) sections.push(light);
  if (systemDark) sections.push(media("prefers-color-scheme: dark", systemDark));
  if (dark) sections.push(dark);

  for (const mode of themes) {
    const { colors, unchecked } = themeColors(theme, mode, file, root, prefix);
    for (const [name, value] of unchecked) {
      warnings.push(`${mode}: "${name}" is "${value}", which cannot be contrast-checked`);
    }
    for (const r of checkPairs(colors, mode, file.accent)) {
      if (!r.pass) {
        warnings.push(
          `${mode}: ${r.pair.fg} on ${r.pair.bg} is ${r.ratio.toFixed(2)}:1, needs ${r.pair.min}:1`,
        );
      }
    }
  }
  return { css: `${sections.join("\n\n")}\n`, warnings };
}

export const themeJsonSchema = (): string =>
  `${JSON.stringify(z.toJSONSchema(themeSchema, { target: "draft-7" }), null, 2)}\n`;
