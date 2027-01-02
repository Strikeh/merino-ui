/**
 * The glass surface: `data-surface="glass"`. One table of values drives both the stylesheet and the
 * contrast check, so the check measures what the browser draws.
 *
 * Glass is declared on panels only, never on the element that carries the attribute. So a page keeps
 * its own tokens outside panels, and a browser that asks for solid gets them back by inheritance.
 */

/** The strengths, weakest tint first. `balanced` is what an element with no `data-glass` gets. */
export const glassStrengths = ["clear", "balanced", "dense"] as const;
export type GlassStrength = (typeof glassStrengths)[number];
export const DEFAULT_GLASS_STRENGTH: GlassStrength = "balanced";

/** Sigma of the backdrop blur, in px. */
export const GLASS_BLUR = 26;
/** Alpha of the grain's light or dark specks, which the contrast check lays over every ground. */
export const GLASS_GRAIN = 0.04;

interface GlassTheme {
  /** The backdrop filter after the blur, in this order: it evens out the picture behind. */
  contrast: number;
  saturate: number;
  brightness: number;
  /** Alpha of the pane's tint: white on light, the darkest neutral on dark. */
  tint: number;
  /** Neutral steps for quiet text and for lines that must be found. */
  muted: number;
  line: number;
  danger: string;
  /** Alpha of white in the raised piece. */
  piece: number;
}

const light = { contrast: 0.42, saturate: 2.4, brightness: 1.32 };
const dark = { contrast: 0.5, saturate: 2.4 };

export const glassValues: Record<GlassStrength, { light: GlassTheme; dark: GlassTheme }> = {
  clear: {
    light: {
      ...light,
      tint: 0.37,
      muted: 900,
      line: 800,
      danger: "#5a0a0e",
      piece: 0.72,
    },
    dark: {
      ...dark,
      brightness: 0.48,
      tint: 0.18,
      muted: 200,
      line: 300,
      danger: "#ffdcd7",
      piece: 0.09,
    },
  },
  balanced: {
    light: {
      ...light,
      tint: 0.48,
      muted: 800,
      line: 800,
      danger: "#6b0d12",
      piece: 0.72,
    },
    dark: {
      ...dark,
      brightness: 0.48,
      tint: 0.34,
      muted: 300,
      line: 400,
      danger: "#ffd3cd",
      piece: 0.1,
    },
  },
  dense: {
    light: {
      ...light,
      tint: 0.66,
      muted: 800,
      line: 800,
      danger: "#7d1216",
      piece: 0.72,
    },
    dark: {
      ...dark,
      brightness: 0.46,
      tint: 0.56,
      muted: 300,
      line: 400,
      danger: "#ffd3cd",
      piece: 0.15,
    },
  },
};

/** Neutral steps, per theme, of a pane's tint, the focus ring and the thumb on a filled track. */
export const glassSteps = {
  pane: { light: 0, dark: 1000 },
  ring: { light: 950, dark: 50 },
  thumbOn: { light: 0, dark: 1000 },
} as const;

/**
 * The selected tint, its hover and the empty track on light glass: see-through, since an opaque step
 * is lost on a panel that has taken the colour of the picture behind it. The tints are of the
 * accent's step `glassTintStep`, the track of the ink.
 */
export const glassTints = {
  "accent-subtle": 0.1,
  "accent-subtle-hover": 0.13,
  track: 0.11,
} as const;
export const glassTintStep = 600;
/**
 * Dark glass keeps the accent preset's solid tint, except for an ink accent: its white tint leaves
 * quiet words on a selected row under 4.5 to 1 there, so it takes these shares of white.
 */
export const glassInkTints = { "accent-subtle": 0.04, "accent-subtle-hover": 0.07 } as const;

/**
 * How far, in percent, a part that paints marks in fixed colours of its own, such as a chart, takes
 * each toward the text colour on glass, where the colour alone is too near the panel for 3 to 1.
 */
export const glassDeepen = { light: 50, dark: 45 } as const;

/**
 * The opaque backings, under a pinned cell or a pane that cannot blur, and under the pointer.
 * Sunken ground and the two soft fills on one have steps of their own, so a shaded column or a
 * highlighted row still shows on the ground it lies on.
 */
export const glassStuck = {
  alpha: 1,
  rest: { light: 0, dark: 950 },
  sunken: { light: 50, dark: 1000 },
  hover: { light: 100, dark: 900 },
  fill: { light: 100, dark: 900 },
  fillHover: { light: 150, dark: 850 },
} as const;

/** Accent steps of text and of marks. A mark needs 3 to 1, so it keeps more of its colour. */
export const glassAccentSteps = {
  text: { light: 950, dark: 50 },
  mark: { light: 900, dark: 100 },
} as const;
export const glassStatusSteps = { light: 950, dark: 100 } as const;
/** A status colour drawn as a mark, such as a failure tick: its solid fill is too near the glass. */
export const glassStatusMarkSteps = { light: 800, dark: 300 } as const;
export const glassStatuses = ["success", "warning", "danger", "info"] as const;

/** The tint of a panel inside a panel. On dark it darkens: a second white tile would grey quiet text. */
export const glassInner = { light: "tile", dark: "fill" } as const;

/** A translucent layer: a neutral step, white or the soft fill's ink, at an alpha. */
export interface Layer {
  colour: "tint" | "white" | "black" | "ink";
  alpha: number;
}

/** The layers that lie on a pane, per theme. */
export const glassLayers = {
  light: {
    tile: { colour: "white", alpha: 0.34 },
    fill: { colour: "ink", alpha: 0.04 },
    // White, not more ink: a hover that darkens light glass takes quiet text under 4.5 to 1.
    "fill-hover": { colour: "white", alpha: 0.34 },
    "fill-active": { colour: "white", alpha: 0.5 },
    hairline: { colour: "ink", alpha: 0.13 },
  },
  dark: {
    tile: { colour: "white", alpha: 0.07 },
    fill: { colour: "black", alpha: 0.18 },
    // Darker, not lighter, for the same reason.
    "fill-hover": { colour: "black", alpha: 0.3 },
    "fill-active": { colour: "black", alpha: 0.42 },
    hairline: { colour: "white", alpha: 0.14 },
  },
} as const satisfies Record<"light" | "dark", Record<string, Layer>>;

/**
 * Panels that stand on the page. A screen is listed apart, since it blurs on a layer of its own.
 * Card, the floating toolbar and the popups that other parts are built on mark themselves with
 * `data-pane`, so a part that renames their slot keeps its glass. A Pro part does the same, and is
 * never named here or among the overlays, since this stylesheet is free.
 */
export const glassPanes: readonly string[] = [
  '[data-pane]:not([data-pane="float"])',
  '[data-slot="accordion"][data-variant="divided"]',
  '[data-slot="accordion"][data-variant="card"] > [data-slot="accordion-item"]',
  '[data-slot="list"][data-variant="outline"]',
  ...["code-block", "table"].map((slot) => `[data-slot="${slot}"]`),
];

export const glassScreens = '[data-slot$="-screen"]';

/** Panels that float over the page, most of them portalled. */
export const glassOverlays: readonly string[] = [
  '[data-pane="float"]',
  ...[
    "alert-dialog",
    "combobox-popup",
    "context-menu",
    "date-picker-popup",
    "hover-card",
    "model-picker-popup",
    "navigation-menu-popup",
    "select-popup",
    "time-field-popup",
    "toast",
  ].map((slot) => `[data-slot="${slot}"]`),
];
