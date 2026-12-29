/**
 * The brand record, as the approved brand library plan asks: one record gives the page link, the install
 * item's address, the item, DESIGN.md and the colour file.
 */
import { describe, expect, it } from "vitest";
import {
  brandItem,
  brandLink,
  brandName,
  brandPath,
  readBrandLink,
  readBrandPath,
  type BrandRecord,
} from "../src/brand-record.js";

const halden: BrandRecord = {
  name: "Halden Freight",
  color: "#0b5d4e",
  radius: 4,
  density: "standard",
  font: "ibm-plex-sans",
  heading: "ibm-plex-sans",
};

const theme = (record: BrandRecord) => brandItem(record).files[0]!.content;
const design = (record: BrandRecord) => brandItem(record).files[1]!.content;

describe("a brand's install address", () => {
  it("is the one the approved preview showed", () => {
    expect(brandPath(halden)).toBe("/b/halden-freight.0b5d4e.r4.standard.ibm-plex-sans.json");
    expect(brandPath(halden, "next")).toBe(
      "/b/halden-freight.0b5d4e.r4.standard.ibm-plex-sans.next.json",
    );
  });

  it.each([
    ["IKEA", "IKEA"],
    ["H&M", "H%26M"],
    ["bol.com", "~bol.com"],
    ["Coca-Cola", "Coca_Cola"],
    ["O'Brien", "O%27Brien"],
    ["Yahoo!", "yahoo%21"],
    ["A - B", "a-_-b"],
    ["Société Générale", "soci%C3%A9t%C3%A9-g%C3%A9n%C3%A9rale"],
  ])("writes %s without a sign a shell or a proxy changes, and reads it back", (name, part) => {
    const path = brandPath({ ...halden, name });
    expect(path).toBe(`/b/${part}.0b5d4e.r4.standard.ibm-plex-sans.json`);
    expect(readBrandPath(path.slice("/b/".length)).record.name).toBe(name);
  });

  it("carries both fonts, a company's own among them", () => {
    const record = {
      ...halden,
      font: { own: "Halden Grotesk" },
      heading: "source-serif-4",
    } as const;
    const path = brandPath(record, "next");
    expect(path).toBe(
      "/b/halden-freight.0b5d4e.r4.standard.~halden-grotesk+source-serif-4.next.json",
    );
    expect(readBrandPath(path.slice("/b/".length))).toEqual({ record, framework: "next" });
  });

  it.each([
    "halden.0b5d.json",
    "halden.0b5d4e.r4.standard.json",
    "halden.0b5d4e.r25.standard.manrope.json",
    "halden.0b5d4e.r4.roomy.manrope.json",
    "halden.0b5d4e.r4.standard.comic-sans.json",
    "halden.0b5d4e.r4.standard.manrope+figtree+dm-sans.json",
    "%7Bx%7D.0b5d4e.r4.standard.manrope.json",
    "%E0%A4%A.0b5d4e.r4.standard.manrope.json",
  ])("refuses %s", (segment) => {
    expect(() => readBrandPath(segment)).toThrow();
  });
});

describe("a company's name", () => {
  it("may hold 40 characters and no more", () => {
    expect(brandName("a".repeat(40))).toBe("a".repeat(40));
    expect(() => brandName("a".repeat(41))).toThrow("at most 40");
  });

  it.each(["Hal\nden", "Halden */", "a{b}", "a<b>", 'a"b', "a`b", "a:b", "a#b", "a\\b", "  ", "&"])(
    "refuses %j",
    (name) => {
      expect(() => brandName(name)).toThrow();
      expect(() => brandPath({ ...halden, name })).toThrow();
      expect(() => brandItem({ ...halden, font: { own: name } })).toThrow();
    },
  );
});

describe("a brand's page link", () => {
  it("reads as settings and opens as the same brand", () => {
    const record: BrandRecord = { ...halden, heading: "source-serif-4", look: "field-notes" };
    const link = brandLink(record, { site: "https://example.test" });
    expect(link).toBe(
      "https://example.test/docs/theme?accent=0b5d4e&radius=4&density=standard" +
        "&name=Halden+Freight&font=ibm-plex-sans&heading=source-serif-4&look=field-notes",
    );
    expect(readBrandLink(new URL(link).search)).toEqual({ ...record, mode: null });
  });

  it("still reads a theme link from before there were brands", () => {
    expect(readBrandLink("?accent=jade&theme=dark")).toEqual({
      color: "jade",
      radius: 10,
      density: "compact",
      font: "instrument-sans",
      heading: "instrument-sans",
      mode: "dark",
    });
  });
});

describe("a brand's install item", () => {
  it("keeps the exact brand colour and brings the font inside its own theme file", () => {
    const item = brandItem(halden);
    expect(theme(halden)).toContain("--merino-preset-light-accent: #0b5d4e;");
    expect(theme(halden)).toContain('@import "@fontsource-variable/ibm-plex-sans";');
    expect(theme(halden)).toContain('--merino-font-sans: "IBM Plex Sans Variable"');
    expect(item.dependencies).toEqual(["@fontsource-variable/ibm-plex-sans@^6.0.0"]);
    // The app's stylesheet names no font, so a changed brand replaces it with the theme file.
    expect(Object.keys(item.css)).toEqual([
      '@import "./components/merino-ui/merino-ui.css"',
      '@import "./components/merino-ui/merino-ui-tailwind.css"',
      '@import "./components/merino-ui/merino-ui-theme.css"',
    ]);
    expect(design(halden)).toContain('name: "Halden Freight"');
    expect(design(halden)).toContain("fontFamily: IBM Plex Sans\n");
  });

  it("points a Next.js app one folder up", () => {
    expect(Object.keys(brandItem(halden, { framework: "next" }).css)[2]).toBe(
      '@import "../components/merino-ui/merino-ui-theme.css"',
    );
  });

  it("adds no font to an app that keeps Merino's own", () => {
    const record = { ...halden, font: "instrument-sans", heading: "instrument-sans" } as const;
    expect(brandItem(record).dependencies).toEqual([]);
    expect(theme(record)).not.toContain("font-sans");
  });

  it("gives a company's own font as an @font-face line for its own file", () => {
    const record = { ...halden, font: { own: "Halden Grotesk" }, heading: "figtree" } as const;
    expect(brandItem(record).dependencies).toEqual(["@fontsource-variable/figtree@^6.0.0"]);
    expect(theme(record)).toContain('font-family: "Halden Grotesk";');
    expect(theme(record)).toContain('src: url("/fonts/halden-grotesk.woff2") format("woff2");');
    expect(design(record)).toContain("public/fonts/halden-grotesk.woff2");
    expect(design(record)).toContain("heading:\n    fontFamily: Figtree\n");
  });
});
