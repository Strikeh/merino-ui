/**
 * The logo of a saved brand: what is stored and the files an app gets. Browser-safe.
 *
 * A company's file is only ever written inside an `<image>` of an SVG we make. An SVG drawn that way
 * runs no script and loads nothing, so an upload needs no sanitising, even opened on its own.
 */

export const logoTypes = ["image/svg+xml", "image/png", "image/jpeg", "image/webp"] as const;
export type LogoType = (typeof logoTypes)[number];

export interface SavedLogo {
  type: LogoType;
  /** The file in base64. */
  data: string;
  width: number;
  height: number;
}

export interface BrandArt {
  logo: SavedLogo;
  /** The company's own logo for dark. */
  dark?: SavedLogo;
  /** A one-colour logo's mark alone on a clear ground: filled with the link colour on dark. */
  shape?: SavedLogo;
}

export const LOGO_MAX_STORED_BYTES = 256 * 1024;
/** The longest side a stored logo file may have. */
export const LOGO_MAX_SIDE = 4096;

type Size = [width: number, height: number];

/** A big-endian number of `count` bytes; the little-endian one with `little`. */
function number(bytes: string, at: number, count: number, little = false): number {
  let value = 0;
  for (let byte = 0; byte < count; byte++) {
    value = value * 256 + bytes.charCodeAt(at + (little ? count - 1 - byte : byte));
  }
  return value;
}

// A Worker has no image decoder, so each reader walks the file's own parts to its end and gives the
// size its header states, or null for a file that is cut short or is no picture.

function png(b: string): Size | null {
  if (!b.startsWith("\x89PNG\r\n\x1a\n")) return null;
  let size: Size | null = null;
  let pixels = false;
  for (let at = 8; at + 12 <= b.length;) {
    const length = number(b, at, 4);
    const kind = b.slice(at + 4, at + 8);
    if (at + 12 + length > b.length) return null;
    if (at === 8) {
      if (kind !== "IHDR" || length !== 13) return null;
      size = [number(b, 16, 4), number(b, 20, 4)];
    }
    if (kind === "IDAT") pixels = true;
    if (kind === "IEND") return pixels ? size : null;
    at += 12 + length;
  }
  return null;
}

function jpeg(b: string): Size | null {
  if (!b.startsWith("\xff\xd8\xff")) return null;
  let size: Size | null = null;
  for (let at = 2; at + 4 <= b.length;) {
    if (b.charCodeAt(at) !== 0xff) return null;
    const marker = b.charCodeAt(at + 1);
    // Fill bytes may stand before a marker.
    if (marker === 0xff) {
      at += 1;
      continue;
    }
    const length = number(b, at + 2, 2);
    // Start of scan: the picture's data follows, and the end marker after it.
    if (marker === 0xda) return b.indexOf("\xff\xd9", at + 2 + length) > 0 ? size : null;
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      size = [number(b, at + 7, 2), number(b, at + 5, 2)];
    }
    at += 2 + length;
  }
  return null;
}

function webp(b: string): Size | null {
  if (!b.startsWith("RIFF") || b.slice(8, 12) !== "WEBP") return null;
  const end = number(b, 4, 4, true) + 8;
  if (end > b.length) return null;
  let size: Size | null = null;
  let pixels = false;
  for (let at = 12; at + 8 <= end;) {
    const kind = b.slice(at, at + 4);
    const length = number(b, at + 4, 4, true);
    const data = at + 8;
    if (data + length > end) return null;
    if (kind === "VP8X") {
      size = [number(b, data + 4, 3, true) + 1, number(b, data + 7, 3, true) + 1];
    } else if (kind === "VP8 " && b.startsWith("\x9d\x01\x2a", data + 3)) {
      size ??= [number(b, data + 6, 2, true) % 0x4000, number(b, data + 8, 2, true) % 0x4000];
      pixels = true;
    } else if (kind === "VP8L" && b.charCodeAt(data) === 0x2f) {
      const bits = number(b, data + 1, 4, true);
      size ??= [(bits % 0x4000) + 1, (Math.floor(bits / 0x4000) % 0x4000) + 1];
      pixels = true;
    } else if (kind === "ANMF") {
      pixels = true;
    }
    // A part of odd length is padded to an even one.
    at = data + length + (length % 2);
  }
  return pixels ? size : null;
}

/** An SVG states no size of its own that we rely on: it has to be one whole `<svg>` element. */
function isSvg(b: string): boolean {
  const element = b
    .replace(/^\xef\xbb\xbf/, "")
    .replace(/<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!DOCTYPE[^>[]*(\[[\s\S]*?\])?>/g, "")
    .trim();
  return (
    /^<svg[\s/>]/.test(element) && (/<\/svg\s*>$/.test(element) || /^<svg[^<>]*\/>$/.test(element))
  );
}

const rasters = { "image/png": png, "image/jpeg": jpeg, "image/webp": webp };

function isPicture(type: LogoType, bytes: string): boolean {
  if (type === "image/svg+xml") return isSvg(bytes);
  const size = rasters[type](bytes);
  return size !== null && size.every((side) => side >= 1 && side <= LOGO_MAX_SIDE);
}

function savedLogo(input: unknown): SavedLogo {
  const { type, data, width, height } = (input ?? {}) as Partial<SavedLogo>;
  const unreadable = new Error("A logo is an SVG, PNG, JPEG or WebP file.");
  if (!logoTypes.includes(type as LogoType) || typeof data !== "string") throw unreadable;
  if (data.length > Math.ceil(LOGO_MAX_STORED_BYTES / 3) * 4) {
    throw new Error("A saved logo is at most 256 KB.");
  }
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(data) || data.length % 4 !== 0) throw unreadable;
  if (!isPicture(type as LogoType, atob(data))) throw unreadable;
  for (const side of [width, height]) {
    if (!Number.isInteger(side) || side! < 1 || side! > LOGO_MAX_SIDE) throw unreadable;
  }
  return { type: type!, data, width: width!, height: height! };
}

/** The art as it may be stored, with nothing but its own fields; throws what is wrong with it. */
export function brandArt(input: unknown): BrandArt {
  const { logo, dark, shape } = (input ?? {}) as Partial<BrandArt>;
  if (!logo) throw new Error("A saved brand needs your logo.");
  return {
    logo: savedLogo(logo),
    ...(dark && { dark: savedLogo(dark) }),
    ...(shape && { shape: savedLogo(shape) }),
  };
}

const image = ({ type, data, width, height }: SavedLogo, extra = "") =>
  `<image href="data:${type};base64,${data}" width="${width}" height="${height}"${extra}/>`;

const svg = ({ width, height }: SavedLogo, body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${body}</svg>\n`;

/**
 * The two logo files an app holds. Both are always written, so a brand that drops its logo for dark
 * leaves no old file behind. `darkInk` is the colour a one-colour logo takes on dark.
 */
export function logoFiles(art: BrandArt, darkInk: string): { light: string; dark: string } {
  const { logo, dark, shape } = art;
  const plain = (file: SavedLogo) => svg(file, image(file));
  const tinted = (mark: SavedLogo) =>
    svg(
      mark,
      `<mask id="mark" style="mask-type:alpha">${image(mark)}</mask>` +
        `<rect width="${mark.width}" height="${mark.height}" fill="${darkInk}" mask="url(#mark)"/>`,
    );
  return {
    light: plain(logo),
    dark: dark ? plain(dark) : shape ? tinted(shape) : plain(logo),
  };
}
