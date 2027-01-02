import {
  GLASS_BLUR,
  GLASS_GRAIN,
  glassAccentSteps,
  glassDeepen,
  glassInner,
  glassLayers,
  glassOverlays,
  glassPanes,
  glassScreens,
  glassStatuses,
  glassStatusMarkSteps,
  glassStatusSteps,
  glassSteps,
  glassStuck,
  glassStrengths,
  glassTints,
  glassTintStep,
  glassValues,
  DEFAULT_GLASS_STRENGTH,
  type Layer,
} from "./glass.js";
import { formatOklch } from "./color.js";
import { inkColor } from "./scales.js";

/** A token of one theme as css.ts writes it: its name and its value. */
export interface ThemeValue {
  name: string;
  value: string;
}

type Themed = readonly [light: string, dark: string];

const SOLID = '[data-surface="solid"]';
const GLASS = '[data-surface="glass"]';

/** Solid regions, one inside another through a glass one, that the selectors can tell apart. */
const SOLID_DEPTH = 3;

/** A descendant chain of `length` regions, solid and glass in turn, starting solid. */
const chain = (length: number): string =>
  Array.from({ length }, (_, i) => (i % 2 === 0 ? SOLID : GLASS)).join(" ");
const within = (selector: string): string => `${selector}, ${selector} *`;

/**
 * Whether the nearest `data-surface` of an element is glass. A selector cannot ask which of two
 * ancestors is nearer, and `@scope`, which can, is missing from the oldest browsers Tailwind v4
 * supports, so each solid region is ruled out unless a glass one stands inside it.
 */
const notSolid = Array.from({ length: SOLID_DEPTH }, (_, depth) => {
  const solid = 2 * depth + 1;
  return `:not(:is(${within(chain(solid))}):not(${within(chain(solid + 1))}))`;
}).join("");

const inGlass = (list: readonly string[]): string =>
  `:is(${list.join(", ")}):is(${within(GLASS)})${notSolid}`;

const rule = (selector: string, lines: readonly string[]): string =>
  `${selector} {\n${lines.map((l) => `  ${l};`).join("\n")}\n}\n`;

const media = (query: string, css: string): string =>
  `${query} {\n${css
    .trimEnd()
    .split("\n")
    .map((l) => (l ? `  ${l}` : l))
    .join("\n")}\n}\n`;

export function glassCss(
  prefix: string,
  light: readonly ThemeValue[],
  dark: readonly ThemeValue[],
): string {
  const v = (name: string) => `var(--${prefix}-${name})`;
  const themed = ([l, d]: Themed): string =>
    l === d ? l : `var(--${prefix}-on-light, ${l}) var(--${prefix}-on-dark, ${d})`;
  const step = ({ light, dark }: { light: number; dark: number }) =>
    themed([v(`neutral-${light}`), v(`neutral-${dark}`)]);
  const mix = (colour: string, alpha: string) =>
    `color-mix(in srgb, ${colour} ${alpha}, transparent)`;
  const pct = (n: number) => `${Math.round(n * 1000) / 10}%`;
  const white = "oklch(1 0 0)";
  const black = v("neutral-1000");
  const layer = ({ colour, alpha }: Layer): string => {
    const base = colour === "ink" ? formatOklch(inkColor) : colour === "white" ? white : black;
    return mix(base, pct(alpha));
  };
  const both = <K extends keyof (typeof glassLayers)["light"]>(key: K): string =>
    themed([layer(glassLayers.light[key]), layer(glassLayers.dark[key])]);

  // Each strength only sets numbers, so data-glass works on any element above a panel.
  // The default goes first: :root weighs as much as an attribute, so it would override one before it.
  const ordered = [
    DEFAULT_GLASS_STRENGTH,
    ...glassStrengths.filter((strength) => strength !== DEFAULT_GLASS_STRENGTH),
  ];
  const strengths = ordered.map((strength) => {
    const s = glassValues[strength];
    const selector =
      strength === DEFAULT_GLASS_STRENGTH
        ? `:root,\n[data-glass="${strength}"]`
        : `[data-glass="${strength}"]`;
    const lines = [
      ["tint-light", pct(s.light.tint)],
      ["tint-dark", pct(s.dark.tint)],
      ["brightness-dark", `${s.dark.brightness}`],
      ["muted-light", v(`neutral-${s.light.muted}`)],
      ["muted-dark", v(`neutral-${s.dark.muted}`)],
      ["line-light", v(`neutral-${s.light.line}`)],
      ["line-dark", v(`neutral-${s.dark.line}`)],
      ["danger-light", s.light.danger],
      ["danger-dark", s.dark.danger],
      ["piece-dark", pct(s.dark.piece)],
    ];
    return rule(
      selector,
      lines.map(([name, value]) => `--${prefix}-gl-${name}: ${value}`),
    );
  });

  const accent = (use: "text" | "mark") =>
    themed([v(`accent-${glassAccentSteps[use].light}`), v(`accent-${glassAccentSteps[use].dark}`)]);
  const lightValues = new Map(light.map((d) => [d.name, d.value]));
  const darkValues = new Map(dark.map((d) => [d.name, d.value]));
  const tinted = (name: keyof typeof glassTints, colour: string): readonly [string, string] => {
    const solid = darkValues.get(name)!;
    return [
      name,
      themed([
        mix(colour, pct(glassTints[name])),
        name === "track" ? solid : `var(--${prefix}-preset-glass-${name}, ${solid})`,
      ]),
    ];
  };
  const tintColour = v(`accent-${glassTintStep}`);
  const accentValues: ReadonlyArray<readonly [string, string]> = [
    tinted("accent-subtle", tintColour),
    tinted("accent-subtle-hover", tintColour),
    ["ring", step(glassSteps.ring)],
    ["track-on", accent("mark")],
    ["accent-text", accent("text")],
    ["thumb-on", step(glassSteps.thumbOn)],
    // The accent's mark as a solid page draws it, for a part that takes it toward the text colour by
    // its own share rather than by glass's step, such as a chart's first colour.
    ["glass-mark", themed([v("preset-light-track-on"), v("preset-dark-track-on")])],
  ];
  const tile = both("tile");
  const muted = themed([v("gl-muted-light"), v("gl-muted-dark")]);
  const status = (name: string) =>
    themed([v(`${name}-${glassStatusSteps.light}`), v(`${name}-${glassStatusSteps.dark}`)]);
  const grounds = ["bg", "surface", "surface-raised", "surface-overlay", "sheet"];
  const tokens: ReadonlyArray<readonly [string, string]> = [
    ...grounds.map((name) => [name, tile] as const),
    ...["surface-sunken", "stage", "fill"].map((name) => [name, both("fill")] as const),
    ...["surface-hover", "fill-hover"].map((name) => [name, both("fill-hover")] as const),
    ["surface-active", both("fill-active")],
    [
      "piece",
      themed([mix(white, pct(glassValues.balanced.light.piece)), mix(white, v("gl-piece-dark"))]),
    ],
    ...["hairline", "border", "border-subtle", "border-strong"].map(
      (name) => [name, both("hairline")] as const,
    ),
    ["border-control", themed([v("gl-line-light"), v("gl-line-dark")])],
    ["fg-muted", muted],
    ["fg-subtle", muted],
    ...accentValues,
    tinted("track", formatOklch(inkColor)),
    // Words written on an ink fill, which glass cannot write in its see-through surface.
    ["on-ink", themed([v("neutral-0"), v("neutral-1000")])],
    // The thumb of a disabled switch that is on: in the surface colour it is lost on its own track.
    ["thumb-disabled-on", v("fg-disabled")],
    // For a backing that is only there on a solid page, where no line runs behind it on glass.
    ["glass-bare", "transparent"],
    ["glass-deepen", themed([`${glassDeepen.light}%`, `${glassDeepen.dark}%`])],
    ["danger-text", themed([v("gl-danger-light"), v("gl-danger-dark")])],
    ["success-text", status("success")],
    ["warning-text", status("warning")],
    ["info-text", status("info")],
    // Code's syntax colours are text; a part that sets its own, on the part itself, keeps them.
    ["code-name", status("info")],
    ["code-string", status("success")],
    ["code-number", status("warning")],
    // A status colour with no label on it needs 3:1 on the glass. It has a name of its own, so a
    // filled button or chip keeps the solid fill.
    ...glassStatuses.map((name) => {
      const { light: l, dark: d } = glassStatusMarkSteps;
      return [`${name}-mark`, themed([v(`${name}-${l}`), v(`${name}-${d}`)])] as const;
    }),
  ];

  // A hook such as field-bg is resolved where it is declared, so a panel has to declare again every
  // hook that reads a token it changes.
  const changed = new Set(tokens.map(([name]) => name));
  const reads = (value: string) =>
    [...value.matchAll(new RegExp(`var\\(--${prefix}-([a-z0-9-]+)\\)`, "g"))].map(
      (m) => m[1] ?? "",
    );
  const hooks: Array<readonly [string, string]> = [];
  const derived = new Set(changed);
  for (let grew = true; grew;) {
    grew = false;
    for (const [name, value] of lightValues) {
      if (derived.has(name) || name.startsWith("accent")) continue;
      const other = darkValues.get(name) ?? value;
      if (![...reads(value), ...reads(other)].some((token) => derived.has(token))) continue;
      derived.add(name);
      hooks.push([name, themed([value, other])]);
      grew = true;
    }
  }

  const shade = (colour: string, alpha: number) => `rgb(${colour} / ${alpha})`;
  const hem = themed([
    `inset 0 0 0 1px ${shade("255 255 255", 0.42)}, inset 0 1px 0 ${shade("255 255 255", 0.9)}`,
    `inset 0 0 0 1px ${shade("255 255 255", 0.13)}, inset 0 1px 0 ${shade("255 255 255", 0.24)}`,
  ]);
  const drop = themed([
    `0 1px 2px ${shade("20 34 52", 0.12)}, 0 24px 48px -28px ${shade("20 34 52", 0.45)}`,
    `0 1px 2px ${shade("0 0 0", 0.3)}, 0 30px 52px -28px ${shade("0 0 0", 0.7)}`,
  ]);
  const filter = (theme: "light" | "dark") => {
    const t = glassValues.balanced[theme];
    const brightness = theme === "light" ? `${t.brightness}` : v("gl-brightness-dark");
    return `blur(${GLASS_BLUR}px) contrast(${t.contrast}) saturate(${t.saturate}) brightness(${brightness})`;
  };
  const grain = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='g' x='0' y='0' width='100%25' height='100%25'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='3 0 0 0 -1 3 0 0 0 -1 3 0 0 0 -1 0 0 0 0 ${GLASS_GRAIN}'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23g)'/%3E%3C/svg%3E")`;
  const backing = ({ light, dark }: { light: number; dark: number }) =>
    themed([
      mix(v(`neutral-${light}`), pct(glassStuck.alpha)),
      mix(v(`neutral-${dark}`), pct(glassStuck.alpha)),
    ]);
  const material: ReadonlyArray<readonly [string, string]> = [
    ["glass-filter", themed([filter("light"), filter("dark")])],
    [
      "glass-pane",
      themed([
        mix(v(`neutral-${glassSteps.pane.light}`), v("gl-tint-light")),
        mix(v(`neutral-${glassSteps.pane.dark}`), v("gl-tint-dark")),
      ]),
    ],
    ["glass-tile", tile],
    [
      "glass-inner",
      themed([
        layer(glassLayers.light[glassInner.light]),
        layer(glassLayers.dark[glassInner.dark]),
      ]),
    ],
    // What stays put while content scrolls under it, and what cannot blur: opaque.
    ["glass-stuck", backing(glassStuck.rest)],
    ["glass-hem", hem],
    ["glass-drop", drop],
  ];

  const set = (list: ReadonlyArray<readonly [string, string]>) =>
    list.map(([name, value]) => `--${prefix}-${name}: ${value}`);
  const inherit = (names: Iterable<string>) =>
    [...names].map((name) => `--${prefix}-${name}: inherit`);
  const filterLines = (value: string) => [
    `-webkit-backdrop-filter: ${value}`,
    `backdrop-filter: ${value}`,
  ];

  const floating = [...glassPanes, ...glassOverlays];
  const panels = [...floating, glassScreens];
  const anyPanel = inGlass(panels);
  const unfocused = ":not(:focus-visible)";
  const nestedPanes = `${anyPanel} ${inGlass([...glassPanes, glassScreens])}`;
  const nestedOverlays = `${anyPanel} ${inGlass(glassOverlays)}`;
  const inPanel = (list: readonly string[]) => `${anyPanel} ${inGlass(list)}`;
  const accented = inPanel(["[data-accent]"]);
  // Table headers, frozen columns and pinned feet: rows must not show through them. A table pins a
  // column with an inline style.
  // The class is matched as a whole word: a Table row names it only to leave such cells out.
  const stuck = inPanel([
    '[class~="sticky"]',
    '[class$=":sticky"]',
    '[class*=":sticky "]',
    '[style*="sticky"]',
  ]);
  // What hides something: a layer over content, such as a planner week or a strip of days, and a mark
  // or grip with a line running under it.
  // A row lifted by drag reorder is carried over its neighbours; the hook marks it, not the list.
  const cover = inPanel(["[data-cover]", "[data-merino-reorder][data-dragging]"]);
  const stuckHover = backing(glassStuck.hover);
  const stuckSunken = backing(glassStuck.sunken);
  const stuckFill = backing(glassStuck.fill);
  const stuckFillHover = backing(glassStuck.fillHover);
  const interactive = [
    `${inGlass(floating)}[data-interactive="true"]`,
    `${nestedPanes}[data-interactive="true"]`,
  ];
  const linked = [
    `${inGlass(floating)}:has([data-slot="card-link"])`,
    `${nestedPanes}:has([data-slot="card-link"])`,
  ];
  // A photo that blurs itself takes the one blur its panel has, so the panel is opaque.
  const blurs =
    ':has([data-slot="card-overlay"][data-ground="melt"], [data-slot="credit-card"][data-variant="glass"])';
  const tooltip = inGlass(['[data-pane="float"][role="tooltip"]']);
  const arrow = `${inGlass(glassOverlays)} > :is([data-slot="tooltip-arrow"], [data-slot="popover-arrow"], [data-slot="hover-card-arrow"])`;
  const arrowFill = `${arrow} > span`;
  // The half of the turned square that stands outside the popup, so no two tints lie on each other.
  // The tooltip turns it one way on every side; the others turn their first corner outward.
  const tooltipHalf = `${arrow}[data-slot="tooltip-arrow"]`;
  const halves: ReadonlyArray<readonly [string, string]> = [
    [`${arrowFill}`, "0 0, 100% 0, 0 100%"],
    [`${tooltipHalf}[data-side="top"] > span`, "100% 0, 100% 100%, 0 100%"],
    [`${tooltipHalf}[data-side="bottom"] > span`, "0 0, 100% 0, 0 100%"],
    [`${tooltipHalf}[data-side="left"] > span`, "0 0, 100% 0, 100% 100%"],
    [`${tooltipHalf}[data-side="right"] > span`, "0 0, 100% 100%, 0 100%"],
  ];
  // A pane in a theme other than its panel's would tint the panel's glass with the wrong colour, so
  // any theme declared inside a panel gets the opaque backing in its own colours.
  const themedInside = `:is(${panels.join(", ")}) [data-theme]`;
  const rethemed = `${nestedPanes}:is(${within(themedInside)})`;
  // A popup that is not see-through needs an arrow that matches it.
  const stuckArrow = `:is(${nestedOverlays}, ${inGlass(glassOverlays)}${blurs}) > :is([data-slot="tooltip-arrow"], [data-slot="popover-arrow"], [data-slot="hover-card-arrow"]) > span`;
  const screens = inGlass([glassScreens]);
  const sheet = `${screens}::before`;

  // A solid region inside a panel inherits the panel's glass tokens. What it would have inherited
  // on a solid page is kept under a second name, wherever a theme can be declared outside a panel.
  const glassOnly = [...changed].filter((name) => !lightValues.has(name));
  const accentRoles = new Set(accentValues.map(([name]) => name));
  const own = (name: string) => {
    const value = lightValues.get(name);
    // A token only glass has goes back to unset, so what reads it takes its fallback.
    return value ? themed([value, darkValues.get(name) ?? value]) : "initial";
  };
  const themedNames = [...changed, ...hooks.map(([name]) => name)];
  const covered = [
    ...grounds,
    "surface-sunken",
    "fill",
    "surface-hover",
    "surface-active",
    "fill-hover",
    "piece",
  ];
  // A part paints a cover in the selected tint too, so under a cover that is its solid value.
  const coverTints = ["accent-subtle", "accent-subtle-hover"];
  // A hook the panel resolved keeps the see-through value, so a cover declares its own again.
  const reached = new Set([...covered, ...coverTints]);
  const coverHooks = hooks.filter(([name, value]) => {
    if (!reads(value).some((token) => reached.has(token))) return false;
    reached.add(name);
    return true;
  });
  const ofAccent = (name: string) =>
    accentRoles.has(name) || (lightValues.get(name) ?? "").includes(`--${prefix}-preset-`);
  const kept = themedNames.filter((name) => !ofAccent(name) && !glassOnly.includes(name));
  const panel = `:is(${panels.join(", ")})`;
  const keep = [
    ":root",
    `[data-theme]:not(${anyPanel})`,
    `:is([data-accent], [data-surface]):not(${panel}, ${panel} *)`,
  ].join(",\n");
  const island = `${panel}:is(${within(GLASS)}) ${SOLID}`;

  const rules = [
    rule(
      keep,
      kept.map((name) => `--${prefix}-solid-${name}: var(--${prefix}-${name})`),
    ),
    rule(anyPanel, set([...material, ...tokens, ...hooks])),
    rule(inGlass(floating), [
      `background-color: ${v("glass-pane")}`,
      `background-image: ${grain}`,
      "border-color: transparent",
      ...filterLines(v("glass-filter")),
    ]),
    // The focus ring is a shadow too, so a focused panel keeps the ring.
    rule(`${inGlass(glassPanes)}${unfocused}`, [
      `box-shadow: ${v("glass-hem")}, ${v("glass-drop")}`,
    ]),
    rule(`${inGlass(glassOverlays)}${unfocused}`, [
      `box-shadow: ${v("glass-hem")}, ${v("shadow-float")}`,
    ]),
    // A screen blurs on a layer behind its content: a filter on the screen itself would pin its
    // fixed bars to it instead of the window.
    rule(screens, ["position: relative", "isolation: isolate", "background-color: transparent"]),
    rule(sheet, [
      'content: ""',
      "position: absolute",
      "inset: 0",
      "z-index: -1",
      "border-radius: inherit",
      "pointer-events: none",
      `background-color: ${v("glass-pane")}`,
      `background-image: ${grain}`,
      `box-shadow: ${v("glass-hem")}`,
      ...filterLines(v("glass-filter")),
    ]),
    // One blur per panel: a panel inside another only tints.
    rule(nestedPanes, [
      `background-color: ${v("glass-inner")}`,
      "background-image: none",
      ...filterLines("none"),
    ]),
    rule(`${nestedPanes}${unfocused}`, [`box-shadow: ${v("glass-hem")}`]),
    rule(`${nestedPanes}::before`, ["content: none"]),
    // A bar or strip that floats over content only tints as a pane inside a pane, so it covers.
    rule(`${nestedPanes}[data-cover]`, [`background-color: ${v("glass-stuck")}`]),
    rule(nestedOverlays, [
      `background-color: ${v("glass-stuck")}`,
      "background-image: none",
      ...filterLines("none"),
    ]),
    rule(`${inGlass(floating)}${blurs}`, [
      `background-color: ${v("glass-stuck")}`,
      ...filterLines("none"),
    ]),
    rule(`${screens}${blurs}::before`, [
      `background-color: ${v("glass-stuck")}`,
      ...filterLines("none"),
    ]),
    // The state colour lies over the glass instead of replacing it. Hover paint stays off where
    // nothing can hover, as it does on solid.
    media(
      "@media (hover: hover)",
      [
        rule(interactive.map((s) => `${s}:hover`).join(",\n"), [
          `background-image: linear-gradient(${v("surface-hover")}, ${v("surface-hover")}), ${grain}`,
        ]),
        rule([...interactive, ...linked].map((s) => `${s}:hover${unfocused}`).join(",\n"), [
          `box-shadow: ${v("glass-hem")}, ${v("shadow-lift")}`,
        ]),
      ].join("\n"),
    ),
    rule(interactive.map((s) => `${s}:active`).join(",\n"), [
      `background-image: linear-gradient(${v("surface-active")}, ${v("surface-active")}), ${grain}`,
    ]),
    rule(rethemed, [`background-color: ${v("glass-stuck")}`]),
    // A panel with a theme of its own holds glass values under the public names, so a solid part
    // inside it takes that theme's built-in values rather than what the page saved.
    rule(
      `${anyPanel}[data-theme]`,
      kept.map((name) => `--${prefix}-solid-${name}: initial`),
    ),
    rule(
      island,
      // glass-stuck is read by name where a part paints its own cover, so it goes with them.
      [...glassOnly, "glass-stuck"].map((name) => `--${prefix}-${name}: initial`),
    ),
    // A solid element with a theme of its own has that theme's tokens declared on it.
    rule(
      `${island}:not([data-theme])`,
      themedNames
        .filter((name) => !glassOnly.includes(name))
        .map((name) =>
          ofAccent(name)
            ? `--${prefix}-${name}: ${own(name)}`
            : `--${prefix}-${name}: var(--${prefix}-solid-${name}, ${own(name)})`,
        ),
    ),
    rule(accented, set(accentValues)),
    // These two write the backing out: they also reach glass switched back on inside a solid part,
    // where the name is unset and no panel of its own sets it again.
    rule(stuck, [
      ...["bg", "surface"].map((name) => `--${prefix}-${name}: ${backing(glassStuck.rest)}`),
      `--${prefix}-surface-sunken: ${stuckSunken}`,
      ...["surface-hover", "surface-active"].map((name) => `--${prefix}-${name}: ${stuckHover}`),
    ]),
    rule(cover, [
      ...grounds.map((name) => `--${prefix}-${name}: ${backing(glassStuck.rest)}`),
      `--${prefix}-surface-sunken: ${stuckSunken}`,
      `--${prefix}-fill: ${stuckFill}`,
      `--${prefix}-fill-hover: ${stuckFillHover}`,
      ...["surface-hover", "surface-active"].map((name) => `--${prefix}-${name}: ${stuckHover}`),
      // A theme file's piece colour stays outside glass, and a panel with a theme saves none.
      `--${prefix}-piece: ${own("piece")}`,
      ...coverTints.map((name) => `--${prefix}-${name}: ${own(name)}`),
      ...set(coverHooks),
    ]),
    rule(tooltip, [`color: ${v("fg")}`, `--${prefix}-fg-inverse: ${v("fg")}`]),
    // An arrow lies outside its popup's blur, so it takes the popup's tint and grain alone.
    rule(arrowFill, [
      `background-color: ${v("glass-pane")}`,
      `background-image: ${grain}`,
      "border-color: transparent",
      "box-shadow: none",
    ]),
    ...halves.map(([selector, points]) => rule(selector, [`clip-path: polygon(${points})`])),
    rule(stuckArrow, [`background-color: ${v("glass-stuck")}`, "background-image: none"]),
  ];

  const drawn = [
    "background-color: revert-layer",
    "background-image: revert-layer",
    "border-color: revert-layer",
    ...filterLines("revert-layer"),
  ];
  // A panel with a theme or accent of its own must not inherit its parent's: it resolves its own.
  const resolved = (names: readonly string[]) =>
    names.map((name) => `--${prefix}-${name}: ${own(name)}`);
  const everywhere = [anyPanel, accented, stuck, cover].join(",\n");
  const solid = [
    rule(everywhere, inherit(themedNames)),
    rule(anyPanel, [`--${prefix}-glass-stuck: initial`]),
    rule(`${anyPanel}[data-theme]`, resolved(themedNames)),
    rule(`${anyPanel}[data-accent]`, resolved(themedNames.filter(ofAccent))),
    rule(
      [inGlass(floating), nestedPanes, `${nestedPanes}[data-cover]`, nestedOverlays].join(",\n"),
      drawn,
    ),
    rule(`${inGlass(floating)}${blurs}`, drawn),
    rule(
      [
        `${inGlass(glassPanes)}${unfocused}`,
        `${inGlass(glassOverlays)}${unfocused}`,
        `${nestedPanes}${unfocused}`,
      ].join(",\n"),
      ["box-shadow: revert-layer"],
    ),
    rule(interactive.flatMap((s) => [`${s}:hover`, `${s}:active`]).join(",\n"), [
      "background-image: revert-layer",
    ]),
    rule([...interactive, ...linked].map((s) => `${s}:hover${unfocused}`).join(",\n"), [
      "box-shadow: revert-layer",
    ]),
    rule(screens, [
      "position: revert-layer",
      "isolation: revert-layer",
      "background-color: revert-layer",
    ]),
    rule(sheet, ["content: none"]),
    rule(tooltip, ["color: revert-layer", `--${prefix}-fg-inverse: inherit`]),
    rule(arrowFill, [
      "background-color: revert-layer",
      "background-image: revert-layer",
      "border-color: revert-layer",
      "box-shadow: revert-layer",
    ]),
    ...halves.map(([selector]) => rule(selector, ["clip-path: revert-layer"])),
    rule(rethemed, ["background-color: revert-layer"]),
    rule(stuckArrow, ["background-color: revert-layer", "background-image: revert-layer"]),
  ];

  // Every browser knows prefers-contrast and forced-colors, so with either one nothing here applies
  // and the solid page is drawn by its own rules. Only some know prefers-reduced-transparency, and a
  // query naming an unknown preference is never true, not even negated: it takes glass back instead.
  const guarded = [
    rules.join("\n"),
    "/* Less transparency: solid. */",
    media("@media (prefers-reduced-transparency: reduce)", solid.join("\n")),
  ].join("\n");

  return (
    `/* Glass: data-surface="glass" on any element turns the panels under it to glass, and\n` +
    ` * data-surface="solid" turns a part back. data-glass="clear|balanced|dense" sets the strength. */\n` +
    strengths.join("\n") +
    "\n" +
    media(
      "@supports (backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))",
      media(
        "@media not all and (prefers-contrast: more)",
        media("@media not all and (forced-colors: active)", guarded),
      ),
    )
  );
}
