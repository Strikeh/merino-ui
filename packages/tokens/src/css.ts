import { formatOklch } from "./color.js";
import {
  DEFAULT_DENSITY,
  DEFAULT_RADIUS,
  RADIUS_FULL,
  densities,
  densityTokens,
  depthTokens,
  motionFeels,
  motionFeelValues,
  motionTokens,
  openCloseTokens,
  defaultMotionFeel,
  photoTokens,
  radiusMax,
  radiusMin,
  radiusScale,
  reducedMotionTokens,
  shapeTokens,
  springCss,
  springs,
  typography,
  FONT_PACKAGE,
  type MotionFeel,
  type SpringName,
} from "./foundation.js";
import { glassInkTints } from "./glass.js";
import { glassCss } from "./glass-css.js";
import {
  hueSteps,
  inkColor,
  neutralSteps,
  statusNames,
  accentPresets,
  DEFAULT_ACCENT,
  type Accent,
  type AccentKind,
} from "./scales.js";
import {
  accentRoleNames,
  parseRef,
  primitivesFor,
  refsFor,
  semanticRefs,
  themes,
  type Theme,
} from "./semantic.js";

export const DEFAULT_PREFIX = "merino";

export interface CssOptions {
  /** Custom property prefix: `--<prefix>-<token>`. One setting, so a rename never touches components. */
  prefix?: string;
}

/** One token as it is written into a block. */
export interface Declaration {
  name: string;
  value: string;
  /** True when an accent preset changes the value, directly or through another token. */
  accent: boolean;
}

const varOf = (prefix: string) => (name: string) => `var(--${prefix}-${name})`;
const line = (prefix: string, name: string, value: string) => `  --${prefix}-${name}: ${value};`;

function refCss(ref: string, prefix: string): string {
  const p = parseRef(ref);
  if (p.scale === "white") return formatOklch([1, 0, 0], p.alpha);
  if (p.scale === "ink") return formatOklch(inkColor, p.alpha);
  const base = `var(--${prefix}-${p.scale}-${p.step})`;
  return p.alpha === 1
    ? base
    : `color-mix(in oklch, ${base} ${Math.round(p.alpha * 10000) / 100}%, transparent)`;
}

/**
 * The variable an accent preset writes a role's colour into, one per theme. A theme block reads it
 * rather than the colour itself, so a data-theme element inside a data-accent one keeps the accent.
 */
const presetVar = (theme: Theme, token: string) => `preset-${theme}-${token}`;

/** A preset's colours for the accent roles, in both themes; `own` replaces a role's scale step. */
export function presetLines(
  prefix: string,
  kind: AccentKind,
  own?: Record<Theme, Partial<Record<string, string>>>,
): string[] {
  const roles = themes.flatMap((theme) =>
    refsFor(kind)
      .filter(([token]) => accentRoleNames.has(token))
      .map(([token, light, dark]) =>
        line(
          prefix,
          presetVar(theme, token),
          own?.[theme][token] ?? refCss(theme === "light" ? light : dark, prefix),
        ),
      ),
  );
  // What dark glass reads before the preset's own dark tint; only an ink accent has one.
  const glass = Object.entries(glassInkTints).map(([token, alpha]) =>
    line(
      prefix,
      `preset-glass-${token}`,
      kind === "ink" ? refCss(`neutral-0/${alpha}`, prefix) : "initial",
    ),
  );
  return [...roles, ...glass];
}

/** Every theme-dependent token (colours, then depth) for one theme, with its accent flag. */
export function themeDeclarations(theme: Theme, options: CssOptions = {}): Declaration[] {
  const prefix = options.prefix ?? DEFAULT_PREFIX;
  const v = varOf(prefix);
  const out: Declaration[] = [];
  for (const [token, light, dark] of semanticRefs) {
    const accent = accentRoleNames.has(token);
    const ref = theme === "light" ? light : dark;
    out.push({
      name: token,
      value: accent ? v(presetVar(theme, token)) : refCss(ref, prefix),
      accent,
    });
  }
  for (const [token, light, dark] of depthTokens(v)) {
    out.push({ name: token, value: theme === "light" ? light : dark, accent: false });
  }
  const accentNames = new Set(out.filter((d) => d.accent).map((d) => d.name));
  for (let changed = true; changed;) {
    changed = false;
    for (const d of out) {
      if (d.accent) continue;
      const reads = [...d.value.matchAll(new RegExp(`var\\(--${prefix}-([a-z0-9-]+)\\)`, "g"))];
      if (reads.some((m) => accentNames.has(m[1] ?? ""))) {
        d.accent = true;
        accentNames.add(d.name);
        changed = true;
      }
    }
  }
  return out;
}

const block = (selectors: string[], lines: string[]): string =>
  `${selectors.join(",\n")} {\n${lines.join("\n")}\n}\n`;

const inMedia = (query: string, css: string): string =>
  `@media ${query} {\n${css
    .trimEnd()
    .split("\n")
    .map((l) => (l ? `  ${l}` : l))
    .join("\n")}\n}\n`;

const decls = (prefix: string, list: Declaration[]) =>
  list.map((d) => line(prefix, d.name, d.value));

export function scaleLines(prefix: string, hue: Accent["hue"]): string[] {
  const accent = primitivesFor(hue).accent;
  return hueSteps.map((s) => line(prefix, `accent-${s}`, formatOklch(accent[s])));
}

const px = (n: number) => `${n}px`;

export function radiusLines(prefix: string, r: number): string[] {
  const lines = Object.entries(radiusScale(r)).map(([k, n]) => line(prefix, k, px(n)));
  lines.push(line(prefix, "radius-full", RADIUS_FULL));
  return lines;
}

export function densityLines(prefix: string, d: (typeof densities)[number]): string[] {
  return Object.entries(densityTokens[d]).map(([k, n]) => line(prefix, k, px(n)));
}

function motionLines(prefix: string, mode: "full" | "reduced"): string[] {
  const base = mode === "full" ? motionTokens : reducedMotionTokens;
  const lines = Object.entries(base).map(([k, val]) => line(prefix, k, val));
  for (const name of Object.keys(springs) as SpringName[]) {
    const css = springCss(springs[name]);
    lines.push(
      line(
        prefix,
        `spring-${name}`,
        mode === "full" ? `${css.duration} ${css.easing}` : "0ms linear",
      ),
    );
  }
  return [...lines, ...openCloseLines(prefix, defaultMotionFeel, mode)];
}

const openCloseLines = (prefix: string, feel: MotionFeel, mode: "full" | "reduced") =>
  Object.entries(openCloseTokens(feel, mode)).map(([name, value]) =>
    line(prefix, name, value.replaceAll("--merino-", `--${prefix}-`)),
  );

/** The tokens a feel changes, with full motion or the reduced values every feel shares. */
export function feelLines(prefix: string, feel: MotionFeel, mode: "full" | "reduced"): string[] {
  if (mode === "reduced") {
    const lines = (["dur-fast", "dur-base", "dur-slow"] as const).map((k) =>
      line(prefix, k, reducedMotionTokens[k]),
    );
    for (const name of Object.keys(springs) as SpringName[])
      lines.push(line(prefix, `spring-${name}`, "0ms linear"));
    return [...lines, ...openCloseLines(prefix, feel, mode)];
  }
  const { durations, springs: feelSprings } = motionFeelValues[feel];
  const lines = [
    line(prefix, "dur-fast", `${durations.fast}ms`),
    line(prefix, "dur-base", `${durations.base}ms`),
    line(prefix, "dur-slow", `${durations.slow}ms`),
  ];
  for (const name of Object.keys(feelSprings) as SpringName[]) {
    const css = springCss(feelSprings[name]);
    lines.push(line(prefix, `spring-${name}`, `${css.duration} ${css.easing}`));
  }
  return [...lines, ...openCloseLines(prefix, feel, mode)];
}

/** The open and close values a feel sets; the two shorthands only point at them. */
function feelValues(prefix: string, feel: MotionFeel): [name: string, value: string][] {
  return Object.entries(openCloseTokens(feel, "full"))
    .filter(([name]) => name !== "open-fold" && name !== "close-fold")
    .map(([name, value]) => [name, value.replaceAll("--merino-", `--${prefix}-`)]);
}

/**
 * The chosen feel's open and close values, kept apart from the motion in force: a part that only asks
 * for full motion declares those values again and has to find its ancestor's feel. It holds the curves
 * themselves: a var() in a custom property resolves where that is declared, which may be under reduced
 * motion and its linear curves.
 */
export function feelMemoryLines(prefix: string, feel: MotionFeel): string[] {
  const curve = new RegExp(`var\\(--${prefix}-(ease-[a-z]+)\\)`, "g");
  return feelValues(prefix, feel).map(([name, value]) =>
    line(
      prefix,
      `feel-${name}`,
      value.replace(curve, (_, ease: keyof typeof motionTokens) => motionTokens[ease]),
    ),
  );
}

/**
 * One block per feel. Custom properties inherit, so a feel on a descendant would redeclare tokens an
 * ancestor had reduced; the durations and springs therefore step aside under data-motion="reduced", and
 * a later, more specific rule restores the reduced values while the system asks for less motion. The
 * open and close values read the motion switches instead, so the nearest data-motion decides them.
 */
function feelBlocks(prefix: string): string[] {
  const parts: string[] = [];
  const legacy = (feel: MotionFeel, mode: "full" | "reduced") => {
    const openClose = new Set(openCloseLines(prefix, feel, mode));
    return feelLines(prefix, feel, mode).filter((l) => !openClose.has(l));
  };
  for (const feel of motionFeels) {
    const sel = `[data-motion-feel="${feel}"]`;
    parts.push(
      block(
        [`${sel}:not([data-motion="reduced"], [data-motion="reduced"] *)`],
        legacy(feel, "full"),
      ),
      block([sel], [...feelMemoryLines(prefix, feel), ...switchedOpenCloseLines(prefix, feel)]),
    );
  }
  const reduced = (feel: MotionFeel) => {
    const sel = `[data-motion-feel="${feel}"]`;
    return [
      `:root:not([data-motion]) ${sel}:not([data-motion="full"], [data-motion="full"] *)`,
      `:root:not([data-motion])${sel}`,
    ];
  };
  parts.push(
    inMedia(
      "(prefers-reduced-motion: reduce)",
      motionFeels.map((f) => block(reduced(f), legacy(f, "reduced"))).join("\n"),
    ),
  );
  return parts;
}

function switchedOpenCloseLines(prefix: string, feel: MotionFeel): string[] {
  const own = (value: string) => value.replaceAll("--merino-", `--${prefix}-`);
  const still = openCloseTokens(feel, "reduced");
  return Object.entries(openCloseTokens(feel, "full")).map(([name, value]) =>
    line(
      prefix,
      name,
      value === still[name]
        ? own(value)
        : `var(--${prefix}-on-full-motion, ${own(value)}) var(--${prefix}-on-reduced-motion, ${own(still[name]!)})`,
    ),
  );
}

/**
 * Two switches that name the theme an element is in. The one for its own theme is `initial`, so a
 * var() reading it takes the fallback; the other is empty, so a var() reading it leaves nothing.
 * They inherit, so the nearest data-theme decides at any depth. Selectors cannot tell which of two
 * ancestors is nearer, and `@scope`, which can, is missing from the oldest browsers Tailwind v4 supports.
 */
const themeSwitches = (prefix: string, own: Theme): string[] =>
  themes.map((theme) => line(prefix, `on-${theme}`, theme === own ? "initial" : ""));

/** The same two switches for the motion an element is in, so the nearest data-motion decides. */
const motionSwitches = (prefix: string, own: "full" | "reduced"): string[] =>
  (["full", "reduced"] as const).map((mode) =>
    line(prefix, `on-${mode}-motion`, mode === own ? "initial" : ""),
  );

/**
 * The switches alone, for a theme file imported over a foundation installed before it had them: in the
 * foundation's selectors and order.
 */
export function motionSwitchBlocks(prefix: string): string[] {
  const full = motionSwitches(prefix, "full");
  const reduced = motionSwitches(prefix, "reduced");
  return [
    block([":root", '[data-motion="full"]'], full),
    inMedia("(prefers-reduced-motion: reduce)", block([":root:not([data-motion])"], reduced)),
    block(['[data-motion="reduced"]'], reduced),
  ].map((css) => css.trimEnd());
}

/** The tokens that read the accent, each with its value for the theme the element is in. */
function accentRoleLines(prefix: string, light: Declaration[], dark: Declaration[]): string[] {
  const darkValues = new Map(dark.map((d) => [d.name, d.value]));
  return light
    .filter((d) => d.accent)
    .map(({ name, value }) => {
      const darkValue = darkValues.get(name) ?? value;
      return line(
        prefix,
        name,
        value === darkValue
          ? value
          : `var(--${prefix}-on-light, ${value}) var(--${prefix}-on-dark, ${darkValue})`,
      );
    });
}

/** The whole foundation stylesheet. */
export function generateTokensCss(options: CssOptions = {}): string {
  const prefix = options.prefix ?? DEFAULT_PREFIX;
  const light = themeDeclarations("light", options);
  const dark = themeDeclarations("dark", options);
  const fallback = accentPresets[DEFAULT_ACCENT];
  const primitives = primitivesFor(fallback.hue);
  const parts: string[] = [];

  parts.push(
    `/*\n * ${prefix} foundation tokens. Generated by @merino-ui/tokens; edit a theme file, not this file.\n` +
      ` * Three layers: primitive scales, semantic roles, component hooks. Components read the\n` +
      ` * semantic and hook layers only.\n` +
      ` * Switches: data-theme="light|dark", data-accent="<preset>", data-radius="<0-24>",\n` +
      ` * data-density="compact|standard|comfortable", data-motion="reduced|full", data-motion-feel="calm|crisp|lively",\n` +
      ` * data-surface="glass|solid", data-glass="clear|balanced|dense".\n */\n`,
  );
  // CSS takes an @import only before every rule.
  parts.push(`@import "${FONT_PACKAGE}";`);

  const root: string[] = [];
  for (const s of neutralSteps)
    root.push(line(prefix, `neutral-${s}`, formatOklch(primitives.neutral[s])));
  for (const name of statusNames) {
    for (const s of hueSteps)
      root.push(line(prefix, `${name}-${s}`, formatOklch(primitives[name][s])));
  }
  root.push(...scaleLines(prefix, fallback.hue));
  root.push(...presetLines(prefix, fallback.kind));
  root.push(...radiusLines(prefix, DEFAULT_RADIUS));
  root.push(...densityLines(prefix, DEFAULT_DENSITY));
  root.push(
    ...Object.entries(typography).map(([k, val]) =>
      line(prefix, k, val.replace("var(--merino-", `var(--${prefix}-`)),
    ),
  );
  root.push(...Object.entries(shapeTokens).map(([k, val]) => line(prefix, k, val)));
  root.push(line(prefix, "hit-min", "44px"));
  root.push(...photoTokens(varOf(prefix)).map(([name, value]) => line(prefix, name, value)));
  root.push(...motionLines(prefix, "full"));
  root.push(...motionSwitches(prefix, "full"));
  parts.push(block([":root"], root));

  parts.push(
    block([":root", '[data-theme="light"]'], ["  color-scheme: light;", ...decls(prefix, light)]),
  );
  parts.push(
    inMedia(
      "(prefers-color-scheme: dark)",
      block([":root:not([data-theme])"], ["  color-scheme: dark;", ...decls(prefix, dark)]),
    ),
  );
  parts.push(block(['[data-theme="dark"]'], ["  color-scheme: dark;", ...decls(prefix, dark)]));

  for (const [name, { hue, kind }] of Object.entries(accentPresets)) {
    parts.push(`/* accent: ${name}${hue === null ? "" : ` (hue ${hue})`} */`);
    parts.push(
      block(
        [`[data-accent="${name}"]`],
        [...scaleLines(prefix, hue), ...presetLines(prefix, kind)],
      ),
    );
  }
  parts.push(
    "/* Which theme an element is in: `initial` for its own theme, empty for the other. */",
  );
  parts.push(block([":root", '[data-theme="light"]'], themeSwitches(prefix, "light")));
  parts.push(
    inMedia(
      "(prefers-color-scheme: dark)",
      block([":root:not([data-theme])"], themeSwitches(prefix, "dark")),
    ),
  );
  parts.push(block(['[data-theme="dark"]'], themeSwitches(prefix, "dark")));

  // [data-accent] alone matches every element the first rule names. The longer selectors, and the rule for
  // a root in the system's dark scheme, add weight only: they keep an element's own accent above a theme
  // file's override of the same role, which comes later.
  parts.push("/* Every accent: its roles for the theme the element is in. */");
  parts.push(
    block(
      ["[data-accent]", "[data-theme] [data-accent]", "[data-theme][data-accent]"],
      accentRoleLines(prefix, light, dark),
    ),
  );
  parts.push(
    inMedia(
      "(prefers-color-scheme: dark)",
      block(
        [":root:not([data-theme])[data-accent]"],
        decls(
          prefix,
          dark.filter((d) => d.accent),
        ),
      ),
    ),
  );

  for (let r = radiusMin; r <= radiusMax; r += 1) {
    parts.push(block([`[data-radius="${r}"]`], radiusLines(prefix, r)));
  }
  for (const d of densities) parts.push(block([`[data-density="${d}"]`], densityLines(prefix, d)));

  const reduced = [...motionLines(prefix, "reduced"), ...motionSwitches(prefix, "reduced")];
  const remembered = new Map(
    feelValues(prefix, defaultMotionFeel).map(([name, value]) => [
      line(prefix, name, value),
      line(prefix, name, `var(--${prefix}-feel-${name}, ${value})`),
    ]),
  );
  parts.push(
    block(
      ['[data-motion="full"]'],
      [
        ...motionLines(prefix, "full").map((l) => remembered.get(l) ?? l),
        ...motionSwitches(prefix, "full"),
      ],
    ),
  );
  parts.push(
    inMedia("(prefers-reduced-motion: reduce)", block([":root:not([data-motion])"], reduced)),
  );
  parts.push(block(['[data-motion="reduced"]'], reduced));
  parts.push(...feelBlocks(prefix));

  parts.push(
    `/* Focus: an interactive slot shows the focus ring on :focus-visible only. The ring replaces the\n` +
      ` * slot's own shadow while focused; fields use the softer field ring plus a ring-coloured border. */\n` +
      `[data-slot]:focus-visible {\n  outline: none;\n  box-shadow: var(--${prefix}-focus-ring);\n}\n` +
      `[data-slot="field"]:focus-visible {\n  border-color: var(--${prefix}-ring);\n  box-shadow: var(--${prefix}-focus-ring-field);\n}\n` +
      `@media (forced-colors: active) {\n  [data-slot]:focus-visible {\n    outline: 2px solid Highlight;\n  }\n}\n`,
  );
  parts.push(
    `/* Cursor: browsers draw an arrow on a button, and Tailwind v4 leaves it so. The base layer keeps every\n` +
      ` * cursor utility in charge, and :where() lets a plain \`button { cursor: default }\` undo it. */\n` +
      `@layer base {\n  :where(\n    :is(button, summary, [role="button"], [role^="menuitem"]):not(\n        :disabled,\n        [data-disabled],\n        [aria-disabled="true"]\n      )\n  ) {\n    cursor: pointer;\n  }\n}\n`,
  );
  parts.push(moreContrast(prefix));
  parts.push(glassCss(prefix, light, dark));
  parts.push(fineScrollbars(prefix));
  return parts.join("\n");
}

/**
 * Every control without an outline draws a transparent border, which forced colours paint by
 * themselves. A system that asks for more contrast gets the same border painted here, and a field's
 * quiet line at full strength.
 */
function moreContrast(prefix: string): string {
  const v = varOf(prefix);
  const edge = v("border-control");
  return (
    `/* A system that asks for more contrast gets full outlines back. */\n` +
    inMedia(
      "(prefers-contrast: more)",
      block(
        [":root", "[data-theme]", ":root:not([data-theme])"],
        [
          line(prefix, "control-edge", edge),
          line(prefix, "field-border", edge),
          line(prefix, "hairline", edge),
        ],
      ),
    )
  );
}

/**
 * Two ways to draw one bar. Chrome keeps the arrows on a bar that `scrollbar-width` or
 * `scrollbar-color` styles and then ignores the pseudo-elements, so only a browser without those
 * pseudo-elements may read the two properties.
 */
function fineScrollbars(prefix: string): string {
  const on = ':where([data-slot], [data-scrollbars="fine"], [data-scrollbars="fine"] *)';
  const v = varOf(prefix);
  return (
    `/* Scrollbars: a thin thumb without arrows or a track, on every slot that scrolls and on all that\n` +
    ` * scrolls in data-scrollbars="fine". A touch screen keeps its own bar, which lies over the content,\n` +
    ` * and forced colours keep the system's. The base layer lets scrollbar-width: none still hide one. */\n` +
    `@layer base {\n` +
    `  @media (hover: hover) and (pointer: fine) and (forced-colors: none) {\n` +
    `    ${on}::-webkit-scrollbar {\n      width: 10px;\n      height: 10px;\n      background: transparent;\n    }\n` +
    `    ${on}::-webkit-scrollbar-corner {\n      background: transparent;\n    }\n` +
    `    ${on}::-webkit-scrollbar-thumb {\n      border: 3px solid transparent;\n      border-radius: 9999px;\n      background: ${v("scrollbar-thumb")} padding-box;\n    }\n` +
    `    ${on}::-webkit-scrollbar-thumb:hover,\n    ${on}::-webkit-scrollbar-thumb:active {\n      border-width: 2px;\n      background-color: ${v("scrollbar-thumb-hover")};\n    }\n` +
    `  }\n` +
    `  @supports not selector(::-webkit-scrollbar) {\n` +
    `    ${on} {\n      scrollbar-width: thin;\n      scrollbar-color: ${v("scrollbar-thumb")} transparent;\n    }\n` +
    `  }\n}\n`
  );
}

/** Tailwind v4 mapping: utilities such as bg-surface, text-fg-muted and rounded-card read the tokens. */
export function generateTailwindCss(options: CssOptions = {}): string {
  const prefix = options.prefix ?? DEFAULT_PREFIX;
  const v = varOf(prefix);
  const map = (theme: string, token: string, source = token) =>
    `  --${theme}-${token}: ${v(source)};`;
  const lines: string[] = [];
  for (const [token] of semanticRefs) lines.push(map("color", token));
  for (const slot of [
    "control",
    "button",
    "card",
    "overlay",
    "menu",
    "menu-item",
    "toast",
    "checkbox",
    "piece",
    "round",
  ]) {
    lines.push(map("radius", slot, `radius-${slot}`));
  }
  for (const size of ["xs", "sm", "md", "lg", "lift", "float"])
    lines.push(map("shadow-ui", size, `shadow-${size}`));
  lines.push(`  --font-ui: ${v("font-sans")};`);
  lines.push(`  --font-display: ${v("font-display")};`);
  lines.push(`  --font-code: ${v("font-mono")};`);
  for (const size of ["xs", "sm", "base", "lg", "xl", "2xl", "3xl", "4xl"]) {
    lines.push(`  --text-ui-${size}: ${v(`text-${size}`)};`);
  }
  lines.push(
    `  --leading-ui-body: ${v("leading-body")};`,
    `  --leading-ui-title: ${v("leading-title")};`,
  );
  lines.push(
    `  --tracking-ui-body: ${v("tracking-body")};`,
    `  --tracking-ui-title: ${v("tracking-title")};`,
  );
  for (const e of ["standard", "enter", "exit"]) lines.push(`  --ease-ui-${e}: ${v(`ease-${e}`)};`);
  return (
    `/* Tailwind v4 mapping of the ${prefix} tokens. Generated by @merino-ui/tokens.\n` +
    ` * Names that Tailwind already defines (text-sm, shadow-md, rounded-lg) stay untouched. */\n` +
    `@theme inline {\n${lines.join("\n")}\n}\n`
  );
}
