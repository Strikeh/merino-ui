/**
 * A saved brand's logo, as the approved brand library plan asks: an app gets the logo for light and
 * dark from its company's address.
 */
import { describe, expect, it } from "vitest";
import { brandArt, logoFiles, type BrandArt, type SavedLogo } from "../src/brand-art.js";
import { brandItem, type BrandRecord } from "../src/brand-record.js";

const halden: BrandRecord = {
  name: "Halden Freight",
  color: "#0b5d4e",
  radius: 4,
  density: "standard",
  font: "ibm-plex-sans",
  heading: "ibm-plex-sans",
};

/** Whole 4 by 3 pixel pictures, as an image library writes them. */
const PNG =
  "iVBORw0KGgoAAAANSUhEUgAAAAQAAAADCAYAAAC09K7GAAAACXBIWXMAAAPoAAAD6AG1e1JrAAAAEUlEQVQImWPgjvVrQMYMBAUAau4OiQL1gz0AAAAASUVORK5CYII=";
const JPEG =
  "/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAADAAQDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAf/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAgX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCAAGkP/9k=";
const WEBP =
  "UklGRlgAAABXRUJQVlA4WAoAAAAQAAAAAwAAAgAAQUxQSAoAAAABB1DAiAhERP8DVlA4ICgAAABwAQCdASoEAAMAAUAmJaACdAGIQAD+9hM7J3pf/5gn/v9/3+8lwAAA";
const SVG =
  '<?xml version="1.0"?><!-- mark --><svg xmlns="http://www.w3.org/2000/svg"><script/></svg>';

const saved = (type: SavedLogo["type"], data: string): SavedLogo => ({
  type,
  data,
  width: 120,
  height: 40,
});
const file = (type: SavedLogo["type"], text: string) =>
  saved(type, Buffer.from(text, "latin1").toString("base64"));
const png = saved("image/png", PNG);
const svg = file("image/svg+xml", SVG);
/** The file without its last bytes. */
const cut = (type: SavedLogo["type"], data: string) =>
  saved(type, Buffer.from(data, "base64").subarray(0, -8).toString("base64"));

const unreadable = "A logo is an SVG, PNG, JPEG or WebP file.";

describe("a saved logo", () => {
  it.each<[string, unknown, string]>([
    ["no logo", {}, "A saved brand needs your logo."],
    ["a page named a picture", { logo: file("image/png", "<!doctype html>") }, unreadable],
    ["another type", { logo: { ...png, type: "text/html" } }, unreadable],
    ["markup in the data", { logo: { ...png, data: '"/><script>' } }, unreadable],
    ["a size that is not one", { logo: { ...png, width: '1"><script>' } }, unreadable],
    [
      "too much",
      { logo: file("image/png", `\x89PNG${"a".repeat(256 * 1024)}`) },
      "A saved logo is at most 256 KB.",
    ],
    ["a PNG signature alone", { logo: file("image/png", "\x89PNG\r\n\x1a\n") }, unreadable],
    ["a PNG cut short", { logo: cut("image/png", PNG) }, unreadable],
    ["a JPEG cut short", { logo: cut("image/jpeg", JPEG) }, unreadable],
    ["a WebP cut short", { logo: cut("image/webp", WEBP) }, unreadable],
    ["an SVG cut short", { logo: file("image/svg+xml", SVG.slice(0, -8)) }, unreadable],
    ["a broken logo for dark", { logo: png, dark: cut("image/png", PNG) }, unreadable],
    ["a broken mark", { logo: png, shape: cut("image/png", PNG) }, unreadable],
  ])("refuses %s", (_, art, message) => {
    expect(() => brandArt(art)).toThrow(message);
  });

  it.each([
    ["PNG", png],
    ["JPEG", saved("image/jpeg", JPEG)],
    ["WebP", saved("image/webp", WEBP)],
    ["SVG", svg],
  ])("takes a whole %s", (_, logo) => {
    expect(brandArt({ logo })).toEqual({ logo });
  });

  it("is only ever written inside an image", () => {
    const { light, dark } = logoFiles(brandArt({ logo: svg }), "#9fd8c8");
    expect(light).not.toContain("<script");
    expect(light).toContain('<image href="data:image/svg+xml;base64,');
    expect(dark).toBe(light);
  });

  it("takes the link colour on dark only for a one-colour mark without its own dark logo", () => {
    const tinted = logoFiles(brandArt({ logo: png, shape: png }), "#9fd8c8");
    expect(tinted.dark).toContain('fill="#9fd8c8" mask="url(#mark)"');
    expect(tinted.light).not.toContain("#9fd8c8");
    const own = logoFiles(brandArt({ logo: png, shape: png, dark: svg }), "#9fd8c8");
    expect(own.dark).toContain("data:image/svg+xml");
    expect(own.dark).not.toContain("#9fd8c8");
  });
});

describe("the brand item of a company address", () => {
  const art: BrandArt = { logo: png };
  const item = brandItem(halden, { art, registry: "@halden" });

  it("brings the theme, DESIGN.md and both logos, and overwrites no other part", () => {
    expect(item.registryDependencies).toEqual([]);
    expect(item.files.map((f) => f.target)).toEqual([
      "components/merino-ui/merino-ui-theme.css",
      "~/DESIGN.md",
      "~/public/brand/logo.svg",
      "~/public/brand/logo-dark.svg",
    ]);
  });

  it("tells an agent the address and where the logo is", () => {
    const design = item.files[1]!.content;
    expect(design).toContain("npx shadcn@latest add @halden/<id>");
    expect(design).toContain("public/brand/logo.svg");
    expect(design).not.toContain("@merino-ui/<id>");
  });
});
