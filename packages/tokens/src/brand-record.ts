/**
 * One record of a company's brand, and everything that comes from it: the readable page link, the
 * address of the install item, the item itself, DESIGN.md and the colour file. Browser-safe.
 */
import { brandTheme, type BrandTheme } from "./brand.js";
import { logoFiles, type BrandArt } from "./brand-art.js";
import { hexColor } from "./brand-rule.js";
import {
  DEFAULT_FONT,
  fontPackages,
  isFontId,
  ownFontFile,
  ownFonts,
  sameFont,
  type Font,
} from "./fonts.js";
import {
  DEFAULT_DENSITY,
  DEFAULT_RADIUS,
  densities,
  radiusMax,
  radiusMin,
  type Density,
} from "./foundation.js";
import { looks, type LookId } from "./looks.js";
import { accentPresets } from "./scales.js";
import type { Theme } from "./semantic.js";

export {
  brandArt,
  logoFiles,
  logoTypes,
  LOGO_MAX_SIDE,
  LOGO_MAX_STORED_BYTES,
  type BrandArt,
  type LogoType,
  type SavedLogo,
} from "./brand-art.js";
export {
  fonts,
  fontStack,
  DEFAULT_FONT,
  ownFontFile,
  sameFont,
  type Font,
  type FontId,
} from "./fonts.js";

/** A whole look sets corners, spacing and fonts; colour and logo stay the company's. */
const lookSettings: Record<LookId, Pick<BrandRecord, "radius" | "density" | "font" | "heading">> = {
  ledger: { radius: 4, density: "compact", font: "ibm-plex-sans", heading: "ibm-plex-sans" },
  studio: { radius: 10, density: "standard", font: "manrope", heading: "manrope" },
  "field-notes": {
    radius: 16,
    density: "comfortable",
    font: "figtree",
    heading: "source-serif-4",
  },
};
export const wholeLooks = Object.fromEntries(
  looks.map(({ id, name }) => [id, { label: name, ...lookSettings[id] }]),
) as Record<LookId, { label: string } & (typeof lookSettings)[LookId]>;
export type WholeLook = LookId;

export interface BrandRecord {
  name: string;
  /** `#rrggbb`, or one of Merino's named accents. */
  color: string;
  radius: number;
  density: Density;
  font: Font;
  heading: Font;
  /** The whole look these settings started from. */
  look?: WholeLook;
}

/** The app an install item is for: its stylesheet sits beside `components/` or one folder below. */
export type Framework = "vite" | "next";

export const NAME_MAX = 40;
// A name is written into CSS, YAML, Markdown and a terminal command, so only these pass.
const NAME = /^[\p{L}\p{M}\p{N} &'’.,+!-]+$/u;

/** The name without outer spaces; throws what is wrong with it. */
export function brandName(input: string): string {
  const name = input.trim();
  if ([...name].length > NAME_MAX) throw new Error(`A name has at most ${NAME_MAX} characters`);
  if (!NAME.test(name) || !/[\p{L}\p{N}]/u.test(name)) {
    throw new Error("A name takes letters, figures, spaces and & ' . , + ! -");
  }
  return name;
}

const fontOf = (font: Font): Font =>
  typeof font === "string" ? font : { own: brandName(font.own) };

/** The record as it may be used; throws what is wrong with it. */
function checked(record: BrandRecord): BrandRecord {
  const { color, radius, density } = record;
  if (!Number.isInteger(radius) || radius < radiusMin || radius > radiusMax) {
    throw new Error(`Corners go from ${radiusMin} to ${radiusMax} px, not ${radius}`);
  }
  if (!densities.includes(density)) throw new Error(`Unknown spacing "${String(density)}"`);
  return {
    ...record,
    name: brandName(record.name),
    color: Object.hasOwn(accentPresets, color) ? color : hexColor(color),
    font: fontOf(record.font),
    heading: fontOf(record.heading),
  };
}

/**
 * A record from outside, such as a browser's form: only its own fields, each of the right kind.
 * Throws what is wrong with it.
 */
export function brandRecord(input: unknown): BrandRecord {
  const { name, color, radius, density, font, heading, look } = (input ?? {}) as Record<
    keyof BrandRecord,
    unknown
  >;
  const readable = (value: unknown): value is Font =>
    typeof value === "string"
      ? isFontId(value)
      : typeof (value as { own?: unknown } | null)?.own === "string";
  if (typeof name !== "string" || typeof color !== "string") {
    throw new Error("A brand has a name and a colour");
  }
  if (!readable(font) || !readable(heading)) throw new Error("A brand has two fonts");
  return checked({
    name,
    color,
    radius: radius as number,
    density: density as Density,
    font,
    heading,
    ...(typeof look === "string" && Object.hasOwn(wholeLooks, look) && { look: look as WholeLook }),
  });
}

const DEFAULT_SITE = "https://merino-ui.com";
/** The page a brand link opens. */
const BRAND_PAGE = "/brand";
const OWN = "own:";

const fontParam = (font: Font): string => (typeof font === "string" ? font : `${OWN}${font.own}`);

/** The readable page link. A default is left out, as theme links always have. */
export function brandLink(
  record: BrandRecord,
  { site = DEFAULT_SITE, theme = "light" }: { site?: string; theme?: Theme } = {},
): string {
  const { name, color, radius, density, font, heading, look } = checked(record);
  const query = new URLSearchParams({ accent: color.replace("#", "") });
  if (radius !== DEFAULT_RADIUS) query.set("radius", String(radius));
  if (density !== DEFAULT_DENSITY) query.set("density", density);
  if (theme === "dark") query.set("theme", "dark");
  query.set("name", name);
  if (font !== DEFAULT_FONT) query.set("font", fontParam(font));
  if (!sameFont(font, heading)) query.set("heading", fontParam(heading));
  if (look) query.set("look", look);
  return `${site}${BRAND_PAGE}?${query}`;
}

/** What a link says about a brand. Old theme links name no company and no fonts. */
export type LinkedBrand = Omit<BrandRecord, "name"> & { name?: string; mode: Theme | null };

const attempt = <T>(read: () => T): T | undefined => {
  try {
    return read();
  } catch {
    return undefined;
  }
};

function fontFromParam(value: string | null): Font | undefined {
  if (value === null) return undefined;
  if (isFontId(value)) return value;
  if (!value.startsWith(OWN)) return undefined;
  return attempt(() => ({ own: brandName(value.slice(OWN.length)) }));
}

/** A page link's brand, or null without a colour it knows. A part it cannot read takes its default. */
export function readBrandLink(search: string): LinkedBrand | null {
  const query = new URLSearchParams(search);
  const accent = query.get("accent") ?? "";
  const color = Object.hasOwn(accentPresets, accent)
    ? accent
    : attempt(() => hexColor(`#${accent.replace(/^#/, "")}`));
  if (!color) return null;
  const radius = Number(query.get("radius") ?? DEFAULT_RADIUS);
  const density = query.get("density") as Density;
  const font = fontFromParam(query.get("font")) ?? DEFAULT_FONT;
  const name = attempt(() => brandName(query.get("name") ?? ""));
  const look = query.get("look") ?? "";
  return {
    color,
    radius:
      Number.isInteger(radius) && radius >= radiusMin && radius <= radiusMax
        ? radius
        : DEFAULT_RADIUS,
    density: densities.includes(density) ? density : DEFAULT_DENSITY,
    font,
    heading: fontFromParam(query.get("heading")) ?? font,
    ...(name !== undefined && { name }),
    ...(Object.hasOwn(wholeLooks, look) ? { look: look as WholeLook } : {}),
    mode: query.get("theme") === "dark" ? "dark" : null,
  };
}

const titled = (name: string): string =>
  name.replace(
    /(^| )(\p{Ll})/gu,
    (_, space: string, letter: string) => space + letter.toUpperCase(),
  );

/**
 * A name as one part of an address: `-` for a space and `_` for a hyphen. A plain name is written
 * small, "halden-freight", and read back with capitals. `~` marks a name that is small itself.
 *
 * No character is percent-encoded that a proxy may decode on the way, and none that a shell reads.
 */
function writeName(name: string): string {
  const small = name.toLowerCase();
  const plain = titled(small) === name;
  const part = encodeURIComponent(
    (plain ? small : name).replaceAll("-", "_").replaceAll(" ", "-"),
  ).replace(/[!']/g, (sign) => `%${sign.charCodeAt(0).toString(16)}`);
  return !plain && name === small ? `~${part}` : part;
}

function readName(part: string): string {
  const exact = part.startsWith("~");
  const name = decodeURIComponent(exact ? part.slice(1) : part)
    .replaceAll("-", " ")
    .replaceAll("_", "-");
  return brandName(!exact && name === name.toLowerCase() ? titled(name) : name);
}

// An own font is told from the six by its `~`.
const writeFont = (font: Font): string =>
  typeof font === "string" ? font : `~${writeName(font.own)}`;

function readFont(part: string): Font {
  if (part.startsWith("~")) return { own: readName(part.slice(1)) };
  if (isFontId(part)) return part;
  throw new Error(`Unknown font "${part}"`);
}

/** The install item's address path. It has no `?` or `&`, which a terminal would cut off. */
export function brandPath(record: BrandRecord, framework: Framework = "vite"): string {
  const { name, color, radius, density, font, heading } = checked(record);
  const typeface = sameFont(font, heading)
    ? writeFont(font)
    : `${writeFont(font)}+${writeFont(heading)}`;
  const next = framework === "next" ? ".next" : "";
  return `/b/${writeName(name)}.${color.replace("#", "")}.r${radius}.${density}.${typeface}${next}.json`;
}

// The name is greedy, so it may hold dots: every part after it has a fixed shape or is the last.
const ADDRESS = /^(.+)\.([0-9a-z]+)\.r(\d{1,2})\.([a-z]+)\.(.+?)(\.next)?\.json$/;

/** The last segment of an address, still percent-encoded; throws what is wrong with it. */
export function readBrandPath(segment: string): { record: BrandRecord; framework: Framework } {
  const match = ADDRESS.exec(segment);
  if (!match) throw new Error("This brand address is not complete");
  const [, name, color, radius, density, typeface, next] = match as unknown as string[];
  const parts = typeface!.split("+");
  if (parts.length > 2) throw new Error("A brand has a text font and a heading font");
  const font = readFont(parts[0]!);
  return {
    record: checked({
      name: readName(name!),
      color: Object.hasOwn(accentPresets, color!) ? color! : `#${color}`,
      radius: Number(radius),
      density: density as Density,
      font,
      heading: parts[1] === undefined ? font : readFont(parts[1]),
    }),
    framework: next ? "next" : "vite",
  };
}

/** What a saved brand says differently from one made on the free page. */
export interface SavedAs {
  /** The company's address, such as `@halden`: where DESIGN.md says parts come from. */
  registry?: string;
  /** Where the brand is changed, in place of the page link. */
  changeAt?: string;
}

/** The colour file, DESIGN.md and everything a page shows of a brand. */
export function brandFiles(
  record: BrandRecord,
  {
    site = DEFAULT_SITE,
    theme = "light",
    registry,
    changeAt,
    logo,
  }: { site?: string; theme?: Theme; logo?: boolean } & SavedAs = {},
): BrandTheme {
  const brand = checked(record);
  return brandTheme(
    {
      accent: brand.color,
      radius: brand.radius,
      density: brand.density,
      name: brand.name,
      typeface: { text: brand.font, heading: brand.heading },
    },
    { link: changeAt ?? brandLink(brand, { site, theme }), registry, logo },
  );
}

export interface BrandItem {
  $schema: string;
  name: "brand";
  type: "registry:item";
  title: string;
  dependencies: string[];
  registryDependencies: string[];
  files: { path: string; type: "registry:file"; target: string; content: string }[];
  css: Record<string, Record<string, never>>;
  docs: string;
}

/**
 * The shadcn registry item `shadcn add` installs from a brand's address.
 *
 * With `art` it is a saved brand's: the logo files come with it and it names no dependency, because
 * `add --overwrite` also overwrites what a dependency brings, and taking a changed brand may change
 * only the theme, the logo, DESIGN.md and the packages.
 */
export function brandItem(
  record: BrandRecord,
  {
    site = DEFAULT_SITE,
    framework = "vite",
    art,
    registry,
    changeAt,
  }: { site?: string; framework?: Framework; art?: BrandArt } & SavedAs = {},
): BrandItem {
  const brand = checked(record);
  const { css, designMd, link, colors } = brandFiles(brand, {
    site,
    registry,
    changeAt,
    logo: art !== undefined,
  });
  const typeface = { text: brand.font, heading: brand.heading };
  const folder = `${framework === "next" ? ".." : "."}/components/merino-ui`;
  const own = ownFonts(typeface)
    .map((name) => ` Add your font file as public/${ownFontFile(name)}.`)
    .join("");
  const logo = art && logoFiles(art, colors.dark["accent-text"]!);
  const logoFile = (name: string, content: string) => ({
    path: `brand/${name}`,
    type: "registry:file" as const,
    target: `~/public/brand/${name}`,
    content,
  });
  return {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: "brand",
    type: "registry:item",
    title: `${brand.name} brand`,
    // Every package is on major 6, as the foundation's own font is.
    dependencies: fontPackages(typeface).map((name) => `${name}@^6.0.0`),
    registryDependencies: art ? [] : [`${site}/r/merino-ui-foundation.json`],
    files: [
      {
        path: "brand/merino-ui-theme.css",
        type: "registry:file",
        target: "components/merino-ui/merino-ui-theme.css",
        content: css,
      },
      { path: "brand/DESIGN.md", type: "registry:file", target: "~/DESIGN.md", content: designMd },
      ...(logo ? [logoFile("logo.svg", logo.light), logoFile("logo-dark.svg", logo.dark)] : []),
    ],
    css: Object.fromEntries(
      ["merino-ui.css", "merino-ui-tailwind.css", "merino-ui-theme.css"].map((file) => [
        `@import "${folder}/${file}"`,
        {},
      ]),
    ),
    docs: `${brand.name}: the theme, its fonts and DESIGN.md are in.${own} Change it at ${link}`,
  };
}
