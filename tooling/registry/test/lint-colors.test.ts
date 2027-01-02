import { describe, expect, it } from "vitest";
import { findRawColours } from "../src/lint-colors.js";
import { check, item, sourceFor } from "./helpers.js";

const whys = (source: string) => findRawColours(source).map((v) => `${v.line}:${v.why}:${v.text}`);

describe("raw colour lint for component styling", () => {
  it("flags hex colours in classes and styles", () => {
    expect(whys('<div className="bg-[#ff0000]"\n  style={{ color: "#abc" }} />')).toEqual([
      "1:hex colour:#ff0000",
      "2:hex colour:#abc",
    ]);
  });

  it("flags colour functions", () => {
    expect(whys("a { color: rgb(0 0 0);\n  border-color: oklch(0.5 0.1 20); }")).toEqual([
      "1:colour function:rgb(",
      "2:colour function:oklch(",
    ]);
  });

  it("flags Tailwind palette and black or white utilities", () => {
    expect(whys('cn("bg-blue-500 text-white hover:border-red-200")')).toEqual([
      "1:Tailwind palette colour:bg-blue-500",
      "1:Tailwind black or white:text-white",
    ]);
  });

  it("flags named colours set as a style", () => {
    expect(whys('const s = { backgroundColor: "red" };')).toEqual([
      '1:named colour:backgroundColor: "red',
    ]);
  });

  it("accepts token utilities, token variables and colour mixing of tokens", () => {
    expect(
      whys(
        'cn("bg-surface text-fg-muted border-border bg-accent/20 ring-ring", "shadow-[0_0_0_1px_var(--merino-ring)]")\n' +
          "a { background: color-mix(in oklab, var(--merino-ring) 24%, transparent); }",
      ),
    ).toEqual([]);
  });

  it("ignores colours that only appear in comments, and anchors such as #main", () => {
    expect(whys('// was #ff0000 before\n/* rgb(0 0 0) */\n<a href="#main">skip</a>')).toEqual([]);
  });

  it("reports the line of each violation", () => {
    expect(whys("ok\nok\nbg-green-600")).toEqual(["3:Tailwind palette colour:bg-green-600"]);
  });
});

describe("registry check with raw colours", () => {
  it("names the item, file, line and colour", async () => {
    const bad = `${sourceFor("status-dot")}export const x = "bg-slate-900";\n`;
    expect(await check([item({}, bad)])).toEqual([
      'status-dot/status-dot.tsx:3: raw colour (Tailwind palette colour) "bg-slate-900"; use a token',
    ]);
  });

  it("allows raw colours in the foundation, which defines the tokens", async () => {
    const css = ":root { --merino-bg: oklch(1 0 0); }\n";
    const found = item(
      { id: "merino-ui-foundation", kind: "foundation", files: [{ path: "merino-ui.css" }] },
      css,
    );
    expect(await check([found])).toEqual([]);
  });

  describe("colour data (the Colour picker contract)", () => {
    const picker = (source: string) =>
      item({ id: "colour-picker", files: [{ path: "colour-picker.tsx" }] }, source);

    it("accepts a picker source with numeric hue data and alpha swatches", async () => {
      const source = `const presets = [/* merino-colour-data */ "#386cb0cc"];
export function ColourPicker({ hue, selected, names }: Props) {
  const hueColour = /* merino-colour-data */ \`hsl(\${hue} 100% 50%)\`;
  return <div className="bg-surface text-fg border-border">
    <div aria-label={names.plane} style={{ backgroundColor: hueColour }} />
    <div aria-label={names.preset} style={{ backgroundColor: presets[0] }} />
    <div aria-label={names.selected} style={{ backgroundColor: selected }} />
  </div>;
}
`;
      expect(await check([picker(source)])).toEqual([]);
    });

    it("still flags unmarked colours on the same line and in the picker's chrome", async () => {
      const source = `const contrastReference = /* merino-colour-data */ "#ffffff"; const outline = "#1c1c1c";
export function ColourPicker({ label }: Props) {
  return <div className="bg-slate-900" style={{ borderColor: outline }}>
    <div aria-label={label} style={{ backgroundColor: contrastReference }} />
  </div>;
}
`;
      expect(await check([picker(source)])).toEqual([
        'colour-picker/colour-picker.tsx:1: raw colour (hex colour) "#1c1c1c"; use a token',
        'colour-picker/colour-picker.tsx:3: raw colour (Tailwind palette colour) "bg-slate-900"; use a token',
      ]);
    });

    it("does not let the marker waive inline styles or Tailwind classes", async () => {
      const source = `const panelClass = /* merino-colour-data */ "bg-zinc-900";
export function ColourPicker() {
  return <div className={panelClass} style={{ borderColor: /* merino-colour-data */ "#1c1c1c" }} />;
}
`;
      expect(await check([picker(source)])).toEqual([
        'colour-picker/colour-picker.tsx:1: raw colour (Tailwind palette colour) "bg-zinc-900"; use a token',
        'colour-picker/colour-picker.tsx:3: raw colour (hex colour) "#1c1c1c"; use a token',
      ]);
    });
  });

  // Intent: the stores forbid recolouring their badges, so their artwork keeps its own colours. The
  // exemption covers that file alone, and only while the item names it among its own.
  describe("with a file that holds someone else's artwork", () => {
    const badge = { path: "badge.ts", content: 'export const fill = "#ea4335";\n' };
    const withBadge = (artworkFile: string, source?: string) => {
      const found = item(
        {
          files: [{ path: "status-dot.tsx" }, { path: "badge.ts" }],
          artwork: {
            files: [artworkFile],
            note: "The badge belongs to its store.",
            owners: [
              { name: "Store badge", url: "https://store.test/rules", rules: ["Keep it whole."] },
            ],
          },
        },
        source,
      );
      found.files = [found.files[0]!, badge];
      return found;
    };

    it("lets that file keep the owner's colours", async () => {
      expect(await check([withBadge("badge.ts")])).toEqual([]);
    });

    it("still refuses a raw colour in the item's other files", async () => {
      const bad = `${sourceFor("status-dot")}export const x = "bg-slate-900";\n`;
      expect(await check([withBadge("badge.ts", bad)])).toEqual([
        'status-dot/status-dot.tsx:3: raw colour (Tailwind palette colour) "bg-slate-900"; use a token',
      ]);
    });

    it("refuses an artwork file the item does not ship", async () => {
      expect(await check([withBadge("other.ts")])).toEqual([
        'status-dot/badge.ts:1: raw colour (hex colour) "#ea4335"; use a token',
        'status-dot: artwork file "other.ts" is not one of the item\'s files',
      ]);
    });
  });
});
