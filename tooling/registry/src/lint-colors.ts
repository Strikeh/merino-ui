import ts from "typescript";

const TAILWIND_PALETTE =
  "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";
const UTILITIES =
  "bg|text|border|border-[xytblrse]|ring|ring-offset|outline|fill|stroke|from|via|to|divide|accent|caret|decoration|shadow|placeholder";
const NAMED =
  "white|black|red|green|blue|yellow|orange|purple|pink|gray|grey|silver|gold|cyan|magenta|teal|navy|brown";

const HEX = String.raw`#(?:[\da-f]{8}|[\da-f]{6}|[\da-f]{3,4})`;
const rules: ReadonlyArray<{ why: string; pattern: RegExp }> = [
  { why: "hex colour", pattern: new RegExp(String.raw`(?<![\w&])${HEX}(?![\w-])`, "i") },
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

const COLOUR_DATA_MARKER = "/* merino-colour-data */";
const hexLiteral = new RegExp(`^${HEX}$`, "i");
const channelColour = /^((?:rgba?|hsla?)\()(?:[\d.%+,/\s-]|deg|grad|rad|turn)+\)$/i;

/** Mask only the marked colour token, so nearby styling and template expressions still get checked. */
function maskColourData(source: string, file: string): string {
  if (!source.includes(COLOUR_DATA_MARKER) || !/\.tsx?$/.test(file)) return source;
  const ast = ts.createSourceFile(file, source, ts.ScriptTarget.Latest);
  let masked = source;

  const mask = (value: ts.Expression): void => {
    const start = value.getStart(ast);
    if (source.slice(value.getFullStart(), start).trim() !== COLOUR_DATA_MARKER) return;

    const literal = ts.isStringLiteral(value) || ts.isNoSubstitutionTemplateLiteral(value);
    // Use a numeric placeholder to check the shape without evaluating channel expressions.
    const channels = literal
      ? value.text
      : ts.isTemplateExpression(value)
        ? value.head.text + value.templateSpans.map((span) => `0${span.literal.text}`).join("")
        : "";
    const token = hexLiteral.test(channels) ? channels : channelColour.exec(channels)?.[1];
    const offset = start + 1;
    if (!token || !source.startsWith(token, offset)) return;
    masked =
      masked.slice(0, offset) + " ".repeat(token.length) + masked.slice(offset + token.length);
  };

  const visit = (node: ts.Node): void => {
    if (ts.isVariableDeclarationList(node) && (node.flags & ts.NodeFlags.Const) !== 0) {
      for (const { initializer } of node.declarations) {
        if (!initializer) continue;
        if (ts.isArrayLiteralExpression(initializer)) initializer.elements.forEach(mask);
        else mask(initializer);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(ast);
  return masked;
}

export function findRawColours(source: string, file = ""): ColourViolation[] {
  const out: ColourViolation[] = [];
  stripComments(maskColourData(source, file))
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
