/**
 * The typefaces a brand can pick. It names each one's own open-licence package, so an app gets the
 * files from their publisher and Merino hands out none. Browser-safe.
 */
import { typography, FONT_PACKAGE } from "./foundation.js";

export const fonts = {
  "instrument-sans": { family: "Instrument Sans", serif: false, package: FONT_PACKAGE },
  "ibm-plex-sans": {
    family: "IBM Plex Sans",
    serif: false,
    package: "@fontsource-variable/ibm-plex-sans",
  },
  manrope: { family: "Manrope", serif: false, package: "@fontsource-variable/manrope" },
  "source-serif-4": {
    family: "Source Serif 4",
    serif: true,
    package: "@fontsource-variable/source-serif-4",
  },
  figtree: { family: "Figtree", serif: false, package: "@fontsource-variable/figtree" },
  "dm-sans": { family: "DM Sans", serif: false, package: "@fontsource-variable/dm-sans" },
} as const;
export type FontId = keyof typeof fonts;
export const DEFAULT_FONT: FontId = "instrument-sans";

/** One of the six, or the company's own font by its name. */
export type Font = FontId | { own: string };

export interface Typeface {
  text: Font;
  heading: Font;
}

export const isFontId = (id: string): id is FontId => Object.hasOwn(fonts, id);

export const fontFamily = (font: Font): string =>
  typeof font === "string" ? fonts[font].family : font.own;

/** Where an app keeps the file of its own font, under `public/`. */
export function ownFontFile(name: string): string {
  const slug = name
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");
  return `fonts/${slug}.woff2`;
}

/** The CSS font stack a typeface is drawn in. */
export function fontStack(font: Font): string {
  // The foundation's own stack, so choosing its typeface changes nothing.
  if (font === DEFAULT_FONT) return typography["font-sans"]!;
  const fallback =
    typeof font === "string" && fonts[font].serif
      ? "ui-serif, Georgia, serif"
      : "ui-sans-serif, system-ui, sans-serif";
  const family = fontFamily(font);
  const names = typeof font === "string" ? `"${family} Variable", "${family}"` : `"${family}"`;
  return `${names}, ${fallback}`;
}

export const sameFont = (a: Font, b: Font): boolean =>
  typeof a === "string" || typeof b === "string" ? a === b : a.own === b.own;

const chosen = ({ text, heading }: Typeface): Font[] =>
  sameFont(text, heading) ? [text] : [text, heading];

/** The names of the company's own fonts in a typeface. */
export const ownFonts = (typeface: Typeface): string[] =>
  chosen(typeface).flatMap((font) => (typeof font === "string" ? [] : [font.own]));

/** The packages a typeface adds to an app; the foundation brings its own font already. */
export const fontPackages = (typeface: Typeface): string[] =>
  chosen(typeface).flatMap((font) =>
    typeof font === "string" && font !== DEFAULT_FONT ? [fonts[font].package] : [],
  );

/** The sections a theme file needs for a typeface; none for the foundation's own. */
export function fontSections(typeface: Typeface, prefix: string): string[] {
  const { text, heading } = typeface;
  if (text === DEFAULT_FONT && heading === DEFAULT_FONT) return [];
  const imports = fontPackages(typeface).map((name) => `@import "${name}";`);
  const faces = ownFonts(typeface).map(
    (own) =>
      `/* Add your font file as public/${ownFontFile(own)}.\n   For a variable font, add: font-weight: 100 900; */\n` +
      `@font-face {\n  font-family: "${own}";\n  src: url("/${ownFontFile(own)}") format("woff2");\n  font-display: swap;\n}`,
  );
  return [
    // CSS takes an @import only before every rule, so these lead the file.
    ...(imports.length > 0 ? [imports.join("\n")] : []),
    ...faces,
    `:root {\n  --${prefix}-font-sans: ${fontStack(text)};\n  --${prefix}-font-display: ${fontStack(heading)};\n}`,
  ];
}
