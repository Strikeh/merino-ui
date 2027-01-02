/** Everything in direction A (Precision) that is not a colour. */

export const radiusMin = 0;
export const radiusMax = 24;

/** Radius scale from one base value `r` in px: the Corners control of the design direction. */
export function radiusScale(r: number): Record<string, number> {
  const sm = Math.round(0.7 * r);
  // A menu is a short stack of thin rows, so a corner that keeps growing with the base turns the panel
  // and its rows into pills. Its rows sit 4 px inside it, hence a corner 4 px smaller.
  const menu = Math.min(Math.round(1.45 * r), 12);
  return {
    "radius-xs": Math.round(0.4 * r),
    "radius-sm": sm,
    "radius-md": r,
    "radius-lg": Math.round(1.45 * r),
    "radius-xl": Math.round(1.9 * r),
    "radius-control": r,
    "radius-button": r,
    "radius-card": Math.round(1.5 * r),
    "radius-overlay": Math.round(1.9 * r),
    "radius-menu": menu,
    "radius-menu-item": Math.max(menu - 4, Math.min(menu, 2)),
    "radius-toast": Math.round(1.45 * r),
    "radius-checkbox": Math.min(sm, 6),
    // A piece inside a bar: the bar's corner less its 3 px padding.
    "radius-piece": r === 0 ? 0 : Math.max(r - 3, 2),
  };
}
/** `radius-full` is not derived from the base: switches and pills are always round. */
export const RADIUS_FULL = "9999px";
export const DEFAULT_RADIUS = 10;

export const densities = ["compact", "standard", "comfortable"] as const;
export type Density = (typeof densities)[number];
export const DEFAULT_DENSITY: Density = "compact";

/** px values; components read these, there are no separate compact variants. */
export const densityTokens: Record<Density, Record<string, number>> = {
  compact: {
    "control-h-sm": 28,
    "control-h-md": 32,
    "control-h-lg": 38,
    "control-px-sm": 10,
    "control-px-md": 12,
    "control-px-lg": 14,
    "gap-inline": 8,
    "gap-stack": 12,
    "card-pad": 16,
    "dialog-pad": 20,
    "switch-w": 34,
    "switch-h": 20,
    "field-font-size": 14,
  },
  standard: {
    "control-h-sm": 32,
    "control-h-md": 38,
    "control-h-lg": 44,
    "control-px-sm": 12,
    "control-px-md": 15,
    "control-px-lg": 18,
    "gap-inline": 10,
    "gap-stack": 16,
    "card-pad": 20,
    "dialog-pad": 24,
    "switch-w": 38,
    "switch-h": 22,
    "field-font-size": 15,
  },
  comfortable: {
    "control-h-sm": 36,
    "control-h-md": 42,
    "control-h-lg": 50,
    "control-px-sm": 14,
    "control-px-md": 18,
    "control-px-lg": 22,
    "gap-inline": 12,
    "gap-stack": 20,
    "card-pad": 28,
    "dialog-pad": 32,
    "switch-w": 42,
    "switch-h": 24,
    "field-font-size": 15,
  },
};

/** The npm package that brings the text typeface; the foundation's manifest lists it as a dependency. */
export const FONT_PACKAGE = "@fontsource-variable/instrument-sans";

// The package's family name comes first, so the file that was installed wins over a copy of the face
// installed on the visitor's computer. The mono typeface is not shipped and falls back to the system's.
const textStack =
  '"Instrument Sans Variable", "Instrument Sans", ui-sans-serif, system-ui, sans-serif';

/** Typography A. */
export const typography: Record<string, string> = {
  "font-sans": textStack,
  // Titles read this. It follows the text font, so a project that names only that one keeps its titles.
  "font-display": "var(--merino-font-sans)",
  "font-mono": '"JetBrains Mono", ui-monospace, monospace',
  "text-xs": "12px",
  "text-sm": "13px",
  "text-base": "14px",
  "text-lg": "16px",
  "text-xl": "18px",
  "text-2xl": "22px",
  "text-3xl": "28px",
  "text-4xl": "34px",
  "leading-body": "1.45",
  "leading-title": "1.2",
  "tracking-body": "0.004em",
  "tracking-title": "-0.006em",
  "weight-regular": "400",
  "weight-medium": "500",
  "weight-title": "600",
  "label-size": "13px",
  "label-weight": "500",
  // A field's name and a table's head. `inherit` leaves each as the text around it is.
  "label-font": "inherit",
  "label-case": "inherit",
  "label-tracking": "inherit",
};

/**
 * The corner of a shape that is round by habit rather than by need: the switch, badges, count
 * marks and bars. A radio button, an avatar and a spinner are round whatever it says. Not part of the radius
 * scale, so data-radius leaves it alone.
 */
export const shapeTokens: Record<string, string> = { "radius-round": "9999px" };

/**
 * Words and marks on a photo, one set for every part that draws on one. The same in both themes: a
 * photo does not change with the page.
 */
export const photoTokens = (
  v: (name: string) => string,
): ReadonlyArray<readonly [string, string]> => {
  const ink = (percent: number) =>
    `color-mix(in oklch, ${v("neutral-1000")} ${percent}%, transparent)`;
  // The ground rises from nothing to full over this height, and stays full behind every word.
  const stops = (colour: (share: number) => string) =>
    `${colour(0)}, ${colour(0.2)} 26px, ${colour(0.6)} 62px, ${colour(0.87)} 86px, ${colour(1)} 104px`;
  return [
    ["photo-rise", "104px"],
    // Melt: the photo blurred, flattened and darkened under the words, so any photo reads alike.
    ["photo-melt-filter", "blur(26px) contrast(0.5) saturate(2.4) brightness(0.48)"],
    ["photo-melt-tint", ink(18)],
    ["photo-melt-mask", `linear-gradient(${stops((a) => `oklch(0 0 0 / ${a})`)})`],
    // Shade: the sharp photo darkened, at 74% under the first word and 80% at the edge.
    [
      "photo-shade",
      `linear-gradient(${ink(0)}, ${ink(10)} 26px, ${ink(40)} 62px, ${ink(64)} 86px, ${ink(74)} 104px, ${ink(80)})`,
    ],
    ["photo-solid", v("neutral-1000")],
    // A chip or button on the bare photo, and one on a ground that is already dark.
    ["photo-chip", ink(66)],
    ["photo-wash", `color-mix(in oklch, ${v("neutral-0")} 14%, transparent)`],
    ["photo-fg-muted", v("neutral-200")],
  ];
};

/**
 * Depth language "Soft": a soft fill where an outline would be, one raised piece for what is chosen
 * or can be pressed, and shadow for what floats. [token, light, dark].
 */
export const depthTokens = (
  v: (name: string) => string,
): ReadonlyArray<readonly [string, string, string]> => {
  const lift = [
    "0 0 0 1px oklch(0.17 0.006 255 / 0.05), 0 1px 2px oklch(0.17 0.006 255 / 0.08), 0 4px 10px -3px oklch(0.17 0.006 255 / 0.1)",
    "inset 0 1px 0 oklch(1 0 0 / 0.07), 0 0 0 1px oklch(0 0 0 / 0.18), 0 1px 2px oklch(0 0 0 / 0.4), 0 4px 10px -3px oklch(0 0 0 / 0.45)",
  ] as const;
  const float = [
    "0 0 0 1px oklch(0.17 0.006 255 / 0.06), 0 4px 8px -4px oklch(0.17 0.006 255 / 0.08), 0 18px 40px -12px oklch(0.17 0.006 255 / 0.18)",
    "inset 0 1px 0 oklch(1 0 0 / 0.07), 0 0 0 1px oklch(0 0 0 / 0.3), 0 18px 40px -10px oklch(0 0 0 / 0.7)",
  ] as const;
  const filled =
    "inset 0 1px 0 oklch(1 0 0 / 0.14), 0 1px 2px oklch(0.17 0.006 255 / 0.16), 0 4px 10px -4px oklch(0.17 0.006 255 / 0.22)";
  const ringField = `inset 0 0 0 0.5px ${v("ring")}, 0 0 0 3px color-mix(in oklab, ${v("ring")} 24%, transparent)`;
  const both = (token: string, value: string) => [token, value, value] as const;
  return [
    ["shadow-xs", "0 1px 1px oklch(0.17 0.006 255 / 0.05)", "0 1px 1px oklch(0 0 0 / 0.3)"],
    [
      "shadow-sm",
      "0 1px 2px oklch(0.17 0.006 255 / 0.06), 0 1px 1px oklch(0.17 0.006 255 / 0.03)",
      "0 1px 2px oklch(0 0 0 / 0.35)",
    ],
    [
      "shadow-md",
      "0 4px 10px -2px oklch(0.17 0.006 255 / 0.08), 0 2px 4px -2px oklch(0.17 0.006 255 / 0.05)",
      "0 4px 12px -2px oklch(0 0 0 / 0.5)",
    ],
    [
      "shadow-lg",
      "0 12px 28px -6px oklch(0.17 0.006 255 / 0.14), 0 4px 8px -4px oklch(0.17 0.006 255 / 0.08)",
      "0 12px 32px -6px oklch(0 0 0 / 0.6), 0 4px 8px -4px oklch(0 0 0 / 0.4)",
    ],
    ["shadow-lift", ...lift],
    ["shadow-float", ...float],
    ["highlight", "inset 0 1px 0 oklch(1 0 0 / 0)", "inset 0 1px 0 oklch(1 0 0 / 0.05)"],
    // The edge of a control that has no outline: unseen, but drawn by forced colours.
    both("control-edge", "transparent"),
    both("card-shadow", "none"),
    both("card-border", v("hairline")),
    both("button-shadow", v("shadow-lift")),
    both("button-primary-bg", v("accent")),
    both("button-primary-shadow", filled),
    // Its own hook: a theme may give a pale primary button an edge that Delete must not take.
    both("button-destructive-shadow", filled),
    both("button-secondary-bg", v("piece")),
    both("button-secondary-border", v("control-edge")),
    both("button-soft-bg", v("fill-hover")),
    both("field-bg", v("surface")),
    // Quiet at rest and under 3:1; a field's own rule darkens it to border-control under the pointer.
    both("field-border", v("border-strong")),
    both("field-shadow", "none"),
    both("focus-ring", `0 0 0 2px ${v("bg")}, 0 0 0 4px ${v("ring")}`),
    both("focus-ring-field", ringField),
    both("field-inset", "none"),
    both("overlay-border", v("control-edge")),
    both("dialog-shadow", v("shadow-float")),
    // The row under the pointer. The row the keyboard is on takes the full fill.
    both("menu-item-hover", `color-mix(in oklch, ${v("fill")} 75%, transparent)`),
    both("toast-shadow", v("shadow-float")),
    // The thumb of a switch that is on, and of a slider.
    [
      "thumb-shadow",
      "0 0 0 1px oklch(0.17 0.006 255 / 0.1), 0 1px 2px oklch(0.17 0.006 255 / 0.2)",
      "0 0 0 1px oklch(0.17 0.006 255 / 0.6), 0 1px 2px oklch(0 0 0 / 0.4)",
    ],
    both("track-ring", `inset 0 0 0 1px ${v("control-edge")}`),
    // Half the control border: quiet beside the content at rest, and the full 3:1 border once pointed at.
    both("scrollbar-thumb", `color-mix(in oklch, ${v("border-control")} 50%, transparent)`),
    both("scrollbar-thumb-hover", v("border-control")),
    both("pressed-shadow", "none"),
    both("press-y", "0px"),
  ];
};

export interface SpringSpec {
  stiffness: number;
  damping: number;
  mass: number;
}

/** Springs for Motion (`transition={{ type: "spring", ...spring }}`); CSS gets a sampled easing. */
export const springs = {
  press: { stiffness: 900, damping: 52, mass: 1 },
  enter: { stiffness: 620, damping: 46, mass: 1 },
  toggle: { stiffness: 1000, damping: 58, mass: 1 },
  layout: { stiffness: 520, damping: 42, mass: 1 },
} as const satisfies Record<string, SpringSpec>;
export type SpringName = keyof typeof springs;

/** Position of an unit-step spring response at time `t` seconds (under- and critically damped). */
export function springAt({ stiffness, damping, mass }: SpringSpec, t: number): number {
  const w0 = Math.sqrt(stiffness / mass);
  const zeta = damping / (2 * Math.sqrt(stiffness * mass));
  if (zeta < 1) {
    const wd = w0 * Math.sqrt(1 - zeta * zeta);
    const decay = Math.exp(-zeta * w0 * t);
    return 1 - decay * (Math.cos(wd * t) + ((zeta * w0) / wd) * Math.sin(wd * t));
  }
  return 1 - Math.exp(-w0 * t) * (1 + w0 * t);
}

/** Settled means within 0.4 % of the target from then on; the CSS duration adds an 8 ms margin. */
export function springSettleMs(spec: SpringSpec): number {
  let last = 0;
  for (let ms = 1; ms <= 4000; ms += 1) {
    if (Math.abs(springAt(spec, ms / 1000) - 1) > 0.004) last = ms;
  }
  return last + 9;
}

/** The spring as a CSS duration and a `linear()` easing of 37 samples. */
export function springCss(spec: SpringSpec): { duration: string; easing: string } {
  const ms = springSettleMs(spec);
  const points = Array.from({ length: 37 }, (_, i) =>
    i === 36 ? 1 : Math.round(springAt(spec, (ms * i) / 36 / 1000) * 10000) / 10000,
  );
  return { duration: `${ms}ms`, easing: `linear(${points.join(", ")})` };
}

export const motionFeels = ["calm", "crisp", "lively"] as const;
export type MotionFeel = (typeof motionFeels)[number];
export const defaultMotionFeel: MotionFeel = "calm";

/**
 * What a feel changes: the three durations and the four springs. Calm is the base token set above.
 * Crisp springs are damped to the edge of critical (damping ratio 0.94 to 0.96, no visible
 * overshoot); lively ones overshoot by about 4 %.
 */
export const motionFeelValues = {
  calm: { durations: { fast: 100, base: 160, slow: 220 }, springs },
  crisp: {
    durations: { fast: 80, base: 120, slow: 180 },
    springs: {
      press: { stiffness: 2200, damping: 90, mass: 1 },
      enter: { stiffness: 1300, damping: 68, mass: 1 },
      toggle: { stiffness: 1800, damping: 80, mass: 1 },
      layout: { stiffness: 1150, damping: 64, mass: 1 },
    },
  },
  lively: {
    durations: { fast: 120, base: 200, slow: 280 },
    springs: {
      press: { stiffness: 600, damping: 34, mass: 1 },
      enter: { stiffness: 420, damping: 29, mass: 1 },
      toggle: { stiffness: 700, damping: 37, mass: 1 },
      layout: { stiffness: 380, damping: 27, mass: 1 },
    },
  },
} as const satisfies Record<
  MotionFeel,
  { durations: Record<"fast" | "base" | "slow", number>; springs: Record<SpringName, SpringSpec> }
>;

export const motionTokens = {
  "dur-fast": "100ms",
  "dur-base": "160ms",
  "dur-slow": "220ms",
  "ease-standard": "cubic-bezier(0.2, 0, 0, 1)",
  "ease-enter": "cubic-bezier(0.16, 1, 0.3, 1)",
  "ease-exit": "cubic-bezier(0.4, 0, 1, 1)",
  "press-scale": "0.975",
  "press-in": "70ms",
  // How much wider a switch's thumb grows while pressed, and how small it rests while the switch is off.
  "thumb-stretch": "4px",
  "thumb-rest-scale": "0.72",
  "button-press-scale": "0.97",
  "button-press-in": "120ms",
  "button-press-ease": "cubic-bezier(0, 0, 0.2, 1)",
  "enter-fade": "110ms",
  "enter-y": "4px",
  "enter-scale": "0.98",
  "exit-fade": "100ms",
  "exit-y": "2px",
  "exit-scale": "0.985",
  "photo-zoom": "1.035",
  // What a fold does beside its time: how far its content comes down, whether its height takes time at
  // all (1 or 0), the share of the time its content fades over, when that fade starts, and how long a
  // fold waits for something else first.
  "fold-shift": "8px",
  "fold-height": "1",
  "fold-fade": "0.6",
  "fold-delay": "30ms",
  "fold-wait": "0ms",
} as const;

/** With reduced motion: no scale, translate or overshoot; short fades; switches jump. */
export const reducedMotionTokens = {
  "dur-fast": "120ms",
  "dur-base": "120ms",
  "dur-slow": "120ms",
  "ease-standard": "linear",
  "ease-enter": "linear",
  "ease-exit": "linear",
  "press-scale": "1",
  "press-in": "0ms",
  "thumb-stretch": "0px",
  "thumb-rest-scale": "0.72",
  "button-press-scale": "1",
  "button-press-in": "0ms",
  "button-press-ease": "linear",
  "enter-fade": "120ms",
  "enter-y": "0px",
  "enter-scale": "1",
  "exit-fade": "90ms",
  "exit-y": "0px",
  "exit-scale": "1",
  "photo-zoom": "1",
  "fold-shift": "0px",
  "fold-height": "0",
  "fold-fade": "1",
  "fold-delay": "0ms",
  "fold-wait": "0ms",
} as const;

/** How a part comes and goes. A fold pushes the page; the others move over it or in place. */
export const openCloseKinds = ["fold", "grow", "rise", "slide", "swap"] as const;
export type OpenCloseKind = (typeof openCloseKinds)[number];

/** Milliseconds to open and to close at the calm feel. */
const calmTimes: Record<OpenCloseKind, readonly [open: number, close: number]> = {
  fold: [360, 240],
  grow: [240, 140],
  rise: [320, 200],
  slide: [400, 260],
  swap: [200, 200],
};
const feelPace: Record<MotionFeel, number> = { calm: 1, crisp: 0.65, lively: 1.15 };

/**
 * The open and close tokens of a feel, or the reduced ones every feel shares. Opening runs on the shape
 * of the feel's enter spring over the kind's own time. A lively overshoot shows on grow and rise only:
 * a fold that overshoots would push the page past its place and back.
 *
 * The fold has its time and curve apart as well, because its time grows with the height that folds.
 */
export function openCloseTokens(
  feel: MotionFeel,
  mode: "full" | "reduced",
): Record<string, string> {
  const tokens: Record<string, string> = {};
  const full = mode === "full";
  for (const kind of openCloseKinds) {
    const [open, close] = calmTimes[kind].map((ms) => `${Math.round(ms * feelPace[feel])}ms`);
    const spring = feel === "lively" && kind !== "grow" && kind !== "rise" ? "calm" : feel;
    const openTime = full ? open! : reducedMotionTokens["enter-fade"];
    const openEase = full ? springCss(motionFeelValues[spring].springs.enter).easing : "linear";
    // With reduced motion a fold closes at once; everything else still fades out.
    const closeTime = full ? close! : kind === "fold" ? "0ms" : reducedMotionTokens["exit-fade"];
    const closeEase = full
      ? `var(--merino-ease-${kind === "fold" ? "standard" : "exit"})`
      : "linear";
    if (kind === "fold") {
      tokens["open-fold-time"] = openTime;
      tokens["open-fold-ease"] = openEase;
      tokens["close-fold-time"] = closeTime;
      tokens["close-fold-ease"] = closeEase;
      tokens["open-fold"] = "var(--merino-open-fold-time) var(--merino-open-fold-ease)";
      tokens["close-fold"] = "var(--merino-close-fold-time) var(--merino-close-fold-ease)";
    } else {
      tokens[`open-${kind}`] = `${openTime} ${openEase}`;
      tokens[`close-${kind}`] = `${closeTime} ${closeEase}`;
    }
  }
  return tokens;
}
