/**
 * Components take every colour from a token (a CSS variable or a token utility such as
 * `bg-surface`). A raw colour would not follow a theme, the dark scheme or an accent.
 */

const TAILWIND_PALETTE =
  "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";
const UTILITIES =
  "bg|text|border|border-[xytblrse]|ring|ring-offset|outline|fill|stroke|from|via|to|divide|accent|caret|decoration|shadow|placeholder";
const NAMED =
  "white|black|red|green|blue|yellow|orange|purple|pink|gray|grey|silver|gold|cyan|magenta|teal|navy|brown";

const rules: ReadonlyArray<{ why: string; pattern: RegExp }> = [
  { why: "hex colour", pattern: /(?<![\w&])#(?:[\da-f]{8}|[\da-f]{6}|[\da-f]{3,4})(?![\w-])/i },
  {
    why: "colour function",
    pattern: /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/i,
  },
  {
    why: "Tailwind palette colour",
    pattern: new RegExp(`(?<![\\w-])(?:${UTILITIES})-(?:${TAILWIND_PALETTE})-\\d{2,3}(?![\\w-])`),
  },
  {
    why: "Tailwind black or white",
    pattern: new RegExp(`(?<![\\w-])(?:${UTILITIES})-(?:white|black)(?![\\w-])`),
  },
  {
    why: "named colour",
    pattern: new RegExp(
      `\\b(?:color|background|backgroundColor|background-color|borderColor|border-color|fill|stroke)\\s*:\\s*["']?(?:${NAMED})\\b`,
      "i",
    ),
  },
];

export interface ColourViolation {
  line: number;
  why: string;
  text: string;
}

/** Strips comments but keeps line numbers, so a colour named in a comment is not a violation. */
function stripComments(source: string): string {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "))
    .replace(/(^|[^:"'`])\/\/.*$/gm, (_, lead: string) => lead);
}

export function findRawColours(source: string): ColourViolation[] {
  const out: ColourViolation[] = [];
  stripComments(source)
    .split("\n")
    .forEach((text, index) => {
      for (const { why, pattern } of rules) {
        const match = pattern.exec(text);
        if (match) out.push({ line: index + 1, why, text: match[0] });
      }
    });
  return out;
}

export const isStyleSource = (file: string): boolean => /\.(?:tsx?|jsx?|css|scss|mdx?)$/.test(file);
