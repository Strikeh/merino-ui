/**
 * The browser entry, `@merino-ui/tokens/brand`: one brand colour or named accent in, everything a
 * customer takes away out. It imports nothing from Node and no schema library.
 */
import {
  brandAccent,
  brandColors,
  brandRule,
  brandSections,
  hexColor,
  type Brand,
} from "./brand-rule.js";
import { formatHex, type Srgb } from "./color.js";
import { builtInColors, checkPairs, flatten, type PairResult } from "./contrast.js";
import { DEFAULT_PREFIX, densityLines, presetLines, radiusLines, scaleLines } from "./css.js";
import {
  DEFAULT_DENSITY,
  DEFAULT_RADIUS,
  densities,
  densityTokens,
  radiusMax,
  radiusMin,
  radiusScale,
  typography,
  type Density,
} from "./foundation.js";
import {
  DEFAULT_FONT,
  fontFamily,
  fontSections,
  ownFontFile,
  ownFonts,
  type Font,
  type Typeface,
} from "./fonts.js";
import { accentPresets, type AccentPreset } from "./scales.js";
import { accentRoleNames, themes, type Theme } from "./semantic.js";

export { brandRule, type Brand, type Font, type Typeface };

export interface BrandThemeInput {
  /** A named accent, or a hex colour with or without `#`. */
  accent: string;
  radius?: number;
  density?: Density;
  /** The theme the link opens in. */
  theme?: Theme;
  /** The company's name, as DESIGN.md calls the theme. */
  name?: string;
  typeface?: Typeface;
}

export interface BrandTheme {
  /** The picked colour; for a named accent, its light fill. */
  color: string;
  /** The main button on light: the picked colour, or the nearest lightness a label reads on. */
  fill: string;
  /** The button label on light. */
  label: Brand["label"];
  nearDelete: boolean;
  /** The colours the theme changes, per theme, as CSS values. */
  roles: Record<Theme, Record<string, string>>;
  /** Every semantic colour per theme as `#rrggbb`, with alpha colours laid over the card. */
  colors: Record<Theme, Record<string, string>>;
  pairs: PairResult[];
  css: string;
  link: string;
  designMd: string;
}

const isPreset = (name: string): name is AccentPreset => Object.hasOwn(accentPresets, name);

const cssColor = ({ rgb, alpha }: Srgb): string =>
  alpha === 1 ? formatHex({ rgb, alpha }) : `rgb(${rgb.join(" ")} / ${alpha})`;

/**
 * `site` is the origin the link points at; `link` replaces the brand page link altogether. DESIGN.md
 * names `registry` as where parts come from, and the logo files when the brand has them.
 */
export function brandTheme(
  input: BrandThemeInput,
  {
    site = "https://merino-ui.com",
    link: given,
    registry = "@merino-ui",
    logo = false,
  }: { site?: string; link?: string; registry?: string; logo?: boolean } = {},
): BrandTheme {
  const { radius = DEFAULT_RADIUS, density = DEFAULT_DENSITY, theme = "light" } = input;
  const typeface = input.typeface ?? { text: DEFAULT_FONT, heading: DEFAULT_FONT };
  if (!Number.isInteger(radius) || radius < radiusMin || radius > radiusMax) {
    throw new Error(`Corners go from ${radiusMin} to ${radiusMax} px, not ${radius}`);
  }
  if (!densities.includes(density)) throw new Error(`Unknown density "${String(density)}"`);

  const preset = isPreset(input.accent) ? input.accent : null;
  const brand = preset
    ? null
    : brandRule(hexColor(input.accent.startsWith("#") ? input.accent : `#${input.accent}`));
  const colorsOf = (mode: Theme) =>
    brand ? brandColors(brand, mode) : builtInColors(mode, accentPresets[preset!]);
  const colors = { light: colorsOf("light"), dark: colorsOf("dark") };
  const flat = { light: flatten(colors.light), dark: flatten(colors.dark) };
  const accent = brand ? brandAccent(brand) : accentPresets[preset!];
  const pairs = themes.flatMap((mode) => checkPairs(colors[mode], mode, accent));

  const roles = Object.fromEntries(
    themes.map((mode) => [
      mode,
      Object.fromEntries(
        Object.entries(colors[mode])
          .filter(([token]) => accentRoleNames.has(token))
          .map(([token, color]) => [token, cssColor(color)]),
      ),
    ]),
  ) as BrandTheme["roles"];
  if (brand?.pale) {
    roles.light["button-primary-shadow"] = `inset 0 0 0 1px ${roles.light["track-on"]}`;
  }

  const query = [`accent=${preset ?? brand!.color.slice(1)}`];
  if (radius !== DEFAULT_RADIUS) query.push(`radius=${radius}`);
  if (density !== DEFAULT_DENSITY) query.push(`density=${density}`);
  if (theme === "dark") query.push("theme=dark");
  const link = given ?? `${site}/brand?${query.join("&")}`;

  const prefix = DEFAULT_PREFIX;
  const block = (selector: string, lines: string[]) => `${selector} {\n${lines.join("\n")}\n}`;
  const passing = pairs.filter((result) => result.pass).length;
  const sections = [
    `/* Merino UI theme. Import it after merino-ui.css.\n   Change it: ${link}\n   ${passing} of ${pairs.length} colour pairs pass WCAG 2.2 AA, light and dark. */`,
    ...(brand
      ? brandSections(brand, prefix)
      : [
          block(":root:not([data-accent])", [
            ...scaleLines(prefix, accentPresets[preset!].hue),
            ...presetLines(prefix, accentPresets[preset!].kind),
          ]),
        ]),
  ];
  // After the header comment and before every rule, where CSS still takes an @import.
  sections.splice(1, 0, ...fontSections(typeface, prefix));
  if (radius !== DEFAULT_RADIUS) {
    sections.push(block(":root:not([data-radius])", radiusLines(prefix, radius)));
  }
  if (density !== DEFAULT_DENSITY) {
    sections.push(block(":root:not([data-density])", densityLines(prefix, density)));
  }

  const color = brand?.color ?? formatHex(flat.light["accent"]!);
  const label = brand?.label ?? (accentPresets[preset!].kind === "bright" ? "near-black" : "white");
  const nearDelete = brand?.nearDelete ?? false;

  return {
    color,
    fill: brand?.fill ?? color,
    label,
    nearDelete,
    roles,
    colors: Object.fromEntries(
      themes.map((mode) => [
        mode,
        Object.fromEntries(
          Object.entries(flat[mode]).map(([token, color]) => [token, formatHex(color)]),
        ),
      ]),
    ) as BrandTheme["colors"],
    pairs,
    css: `${sections.join("\n\n")}\n`,
    link,
    designMd: designMd({
      title: input.name === undefined ? "Merino UI, your theme" : JSON.stringify(input.name),
      typeface,
      accent: preset
        ? `the ${preset === "neutral" ? "Default" : preset} accent`
        : `brand colour ${color}`,
      radius,
      density,
      flat,
      // Ink turns over on dark, so its label does too.
      labels: {
        light: label,
        dark: (brand ? brand.kind : accentPresets[preset!].kind) === "ink" ? "near-black" : label,
      },
      nearDelete,
      link,
      registry,
      logo,
    }),
  };
}

interface Design {
  /** The YAML value of `name`. */
  title: string;
  typeface: Typeface;
  accent: string;
  radius: number;
  density: Density;
  flat: Record<Theme, Record<string, Srgb>>;
  labels: Record<Theme, Brand["label"]>;
  nearDelete: boolean;
  link: string;
  registry: string;
  logo: boolean;
}

/** A DESIGN.md (Google's design.md format) that tells a coding agent how to use the theme file. */
function designMd(design: Design): string {
  const { title, typeface, accent, radius, density, flat, labels, nearDelete, link } = design;
  const { registry, logo } = design;
  const logoText = logo
    ? "\n\nThe logo is public/brand/logo.svg, and public/brand/logo-dark.svg on dark."
    : "";
  const hex = (mode: Theme, token: string) => formatHex(flat[mode][token]!);
  const rounded = radiusScale(radius);
  const spacing = densityTokens[density];
  const family = fontFamily(typeface.text);
  const heading = fontFamily(typeface.heading);
  const headingType = heading === family ? "" : `\n  heading:\n    fontFamily: ${heading}`;
  const ownFiles = ownFonts(typeface)
    .map(
      (own) =>
        `\n\n${own} is the company's own font. Its file belongs at public/${ownFontFile(own)}.`,
    )
    .join("");
  const labelText =
    labels.light === labels.dark
      ? `The label is ${labels.light} on this colour.`
      : `The label is ${labels.light} on light and ${labels.dark} on dark.`;
  const deleteRule = nearDelete
    ? "\n- Don't rely on colour for Delete: the brand is close to its red. Name the action."
    : "";
  return `---
version: alpha
name: ${title}
description: Merino UI with ${accent}, ${radius} px corners and ${density} spacing.
colors:
  primary: "${hex("light", "accent")}"
  on-primary: "${hex("light", "accent-fg")}"
  link: "${hex("light", "accent-text")}"
  surface: "${hex("light", "surface")}"
  text: "${hex("light", "fg")}"
  primary-dark: "${hex("dark", "accent")}"
  on-primary-dark: "${hex("dark", "accent-fg")}"
  link-dark: "${hex("dark", "accent-text")}"
  surface-dark: "${hex("dark", "surface")}"
typography:
  body:
    fontFamily: ${family}
    fontSize: ${typography["text-base"]}
    lineHeight: ${typography["leading-body"]}${headingType}
rounded:
  control: ${rounded["radius-control"]}px
  card: ${rounded["radius-card"]}px
spacing:
  control-height: ${spacing["control-h-md"]}px
  card-padding: ${spacing["card-pad"]}px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    height: "{spacing.control-height}"
  button-primary-dark:
    backgroundColor: "{colors.primary-dark}"
    textColor: "{colors.on-primary-dark}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.card}"
    padding: "{spacing.card-padding}"
  link:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.link}"
  link-dark:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.link-dark}"
---

## Overview

This app uses Merino UI with one theme file, merino-ui-theme.css. The file
is the source; the values above are a copy to read, never to paste into code.${ownFiles}${logoText}

## Colors

Use the token classes. They follow light and dark by themselves.

- Main action: \`bg-accent text-accent-fg\`. ${labelText}
- Links and coloured text: \`text-accent-text\`, never \`text-accent\`.
- Bars, dots and lines without a label: \`bg-track-on\`.
- Page and cards: \`bg-bg\`, \`bg-surface\`, \`text-fg\`, \`text-fg-muted\`.
- Success, warning and danger keep their own colours. They are never the brand.

## Layout

Take gaps and heights from the theme: \`gap-(--merino-gap-stack)\`,
\`p-(--merino-card-pad)\`, \`h-(--merino-control-h-md)\`.

## Shapes

Corners are \`rounded-control\`, \`rounded-button\` and \`rounded-card\`.

## Do's and Don'ts

- Do use one primary button per view; the others are secondary or ghost.
- Do add a component with \`npx shadcn@latest add ${registry}/<id>\` first.
- Don't write hex, rgb or Tailwind palette colours such as \`bg-blue-600\`.
- Don't set your own text colour on \`bg-accent\`; only \`text-accent-fg\` is checked to read there.${deleteRule}
- Don't edit the theme file by hand. Change it at:
  ${link}
`;
}
