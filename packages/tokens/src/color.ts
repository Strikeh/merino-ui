export type Oklch = readonly [l: number, c: number, h: number];
export type Rgb = readonly [r: number, g: number, b: number];
/** A colour as the browser draws it: 8-bit sRGB plus alpha. */
export interface Srgb {
  rgb: Rgb;
  alpha: number;
}

const toLinear = (v: number): number => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const fromLinear = (v: number): number =>
  v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;

/** Linear sRGB of an OKLCH colour; components may fall outside 0..1 when out of gamut. */
export function oklchToLinear([l, c, h]: Oklch): Rgb {
  const hr = (h * Math.PI) / 180;
  const a = c * Math.cos(hr);
  const b = c * Math.sin(hr);
  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  ];
}

const EPS = 1e-4;
export const inGamut = (lin: Rgb): boolean => lin.every((v) => v >= -EPS && v <= 1 + EPS);

/** Largest chroma at or below `c` that stays inside sRGB at fixed lightness and hue. */
export function maxChroma(l: number, c: number, h: number): number {
  if (inGamut(oklchToLinear([l, c, h]))) return c;
  let lo = 0;
  let hi = c;
  for (let i = 0; i < 30; i += 1) {
    const mid = (lo + hi) / 2;
    if (inGamut(oklchToLinear([l, mid, h]))) lo = mid;
    else hi = mid;
  }
  return lo;
}

/** Rounds down so rounding never pushes a colour back out of gamut. */
export const floorTo = (v: number, digits: number): number => {
  const f = 10 ** digits;
  return Math.floor(v * f + 1e-9) / f;
};

export function oklchToSrgb(color: Oklch, alpha = 1): Srgb {
  const lin = oklchToLinear(color);
  const rgb = lin.map((v) =>
    Math.round(255 * Math.min(1, Math.max(0, fromLinear(Math.min(1, Math.max(0, v)))))),
  ) as unknown as Rgb;
  return { rgb, alpha };
}

export function srgbToOklch({ rgb }: Srgb): Oklch {
  const [r, g, b] = rgb.map((v) => toLinear(v / 255)) as unknown as Rgb;
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    Math.hypot(a, bb),
    ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360,
  ];
}

export const formatHex = ({ rgb }: Srgb): string =>
  `#${rgb.map((v) => v.toString(16).padStart(2, "0")).join("")}`;

export function relativeLuminance({ rgb }: Srgb): number {
  const [r, g, b] = rgb.map((v) => toLinear(v / 255)) as unknown as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Source-over compositing in sRGB, as browsers draw translucent colours. */
export function over(top: Srgb, bottom: Srgb): Srgb {
  const a = top.alpha;
  const rgb = top.rgb.map((v, i) =>
    Math.round(v * a + (bottom.rgb[i] ?? 0) * (1 - a)),
  ) as unknown as Rgb;
  return { rgb, alpha: 1 };
}

/** WCAG 2.2 contrast ratio; both colours must be opaque. */
export function wcagRatio(fg: Srgb, bg: Srgb): number {
  const a = relativeLuminance(fg);
  const b = relativeLuminance(bg);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/** APCA-W3 0.0.98G lightness contrast (Lc); negative for light text on a dark background. */
export function apcaLc(text: Srgb, background: Srgb): number {
  const y = ({ rgb }: Srgb) =>
    0.2126729 * (rgb[0] / 255) ** 2.4 +
    0.7151522 * (rgb[1] / 255) ** 2.4 +
    0.072175 * (rgb[2] / 255) ** 2.4;
  const soft = (v: number) => (v < 0.022 ? v + (0.022 - v) ** 1.414 : v);
  const yt = soft(y(text));
  const yb = soft(y(background));
  if (Math.abs(yb - yt) < 0.0005) return 0;
  if (yb > yt) {
    const s = (yb ** 0.56 - yt ** 0.57) * 1.14;
    return s < 0.1 ? 0 : (s - 0.027) * 100;
  }
  const s = (yb ** 0.65 - yt ** 0.62) * 1.14;
  return s > -0.1 ? 0 : (s + 0.027) * 100;
}

/** Parses `oklch(L C H [/ A])`, `#rgb`, `#rrggbb` and `rgb(r g b [/ A])`; null otherwise. */
export function parseColor(input: string): { oklch?: Oklch; srgb: Srgb } | null {
  const text = input.trim().toLowerCase();
  const ok =
    /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)(?:deg)?\s*(?:\/\s*([\d.]+)(%?))?\s*\)$/.exec(
      text,
    );
  if (ok) {
    const l = Number(ok[1]) / (ok[2] ? 100 : 1);
    const alpha = ok[5] === undefined ? 1 : Number(ok[5]) / (ok[6] ? 100 : 1);
    const oklch: Oklch = [l, Number(ok[3]), Number(ok[4])];
    return { oklch, srgb: oklchToSrgb(oklch, alpha) };
  }
  const hex = /^#([\da-f]{3}|[\da-f]{6})$/.exec(text);
  if (hex?.[1]) {
    const h = hex[1].length === 3 ? [...hex[1]].map((x) => x + x).join("") : hex[1];
    const n = (i: number) => parseInt(h.slice(i, i + 2), 16);
    return { srgb: { rgb: [n(0), n(2), n(4)], alpha: 1 } };
  }
  const rgb = /^rgb\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)\s*(?:\/\s*([\d.]+))?\s*\)$/.exec(text);
  if (rgb) {
    return {
      srgb: {
        rgb: [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])],
        alpha: rgb[4] === undefined ? 1 : Number(rgb[4]),
      },
    };
  }
  return null;
}

export const formatOklch = ([l, c, h]: Oklch, alpha = 1): string =>
  `oklch(${l} ${c} ${h}${alpha === 1 ? "" : ` / ${alpha}`})`;
