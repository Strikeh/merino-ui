import { describe, expect, it } from "vitest";
import { resolveSettings } from "../src/settings.js";
import type { Item } from "../src/load.js";
import type { Manifest } from "../src/schema.js";
import { check, item } from "./helpers.js";

/** Button's props as its manifest words them. */
const props: Manifest["props"] = [
  { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', notes: "Height." },
  {
    name: "variant",
    type: '"primary" | "secondary" | "ghost" | "destructive" | "soft" | "link"',
    default: '"secondary"',
    notes: "Weight.",
  },
  { name: "loading", type: "boolean", default: "false", notes: "Busy." },
  { name: "count", type: "number", notes: "A pill." },
];

const PLAY = `export function Play() { return null; }\n`;

const withPlay = (settings: Manifest["settings"], play: string | null = PLAY): Item => {
  const base = item({ props, ...(settings ? { settings } : {}) });
  return play === null
    ? base
    : { ...base, extra: [...base.extra!, { path: "status-dot.play.tsx", content: play }] };
};

// Intent: the approved plan of the settings panel. registry:check refuses a setting whose prop or
// option does not exist, and a component with settings but no play file; a play file is never shipped.
describe("registry check of a component's settings", () => {
  it("passes settings that name real props, with their play file", async () => {
    await expect(check([withPlay([{ prop: "size", label: "Size" }])])).resolves.toEqual([]);
  });

  it.each([
    [
      "an unknown prop",
      [{ prop: "radius", label: "Corners" }],
      'status-dot: setting "radius" is not a prop of the item',
    ],
    [
      "an option the prop does not have",
      [{ prop: "size", label: "Size", names: { xl: "Huge" } }],
      'status-dot: setting "size" names an option "xl" the prop does not have',
    ],
    [
      "a start outside the prop's values",
      [{ prop: "size", label: "Size", start: "xl" }],
      'status-dot: setting "size" starts at "xl", which is not one of its values',
    ],
    [
      "a number without a range",
      [{ prop: "count", label: "Count" }],
      'status-dot: setting "count" is a number, so it needs a range',
    ],
  ])("refuses %s", async (_, settings, message) => {
    await expect(check([withPlay(settings)])).resolves.toEqual([message]);
  });

  it("refuses settings without a play file", async () => {
    await expect(check([withPlay([{ prop: "size", label: "Size" }], null)])).resolves.toEqual([
      "status-dot: lists settings but has no status-dot.play.tsx",
    ]);
  });

  it("refuses a play file listed among the shipped files", async () => {
    const shipped = item({
      props,
      settings: [{ prop: "size", label: "Size" }],
      files: [{ path: "status-dot.tsx" }, { path: "status-dot.play.tsx" }],
    });
    const listed = {
      ...shipped,
      extra: [...shipped.extra!, { path: "status-dot.play.tsx", content: PLAY }],
    };
    await expect(check([listed])).resolves.toContain(
      "status-dot: status-dot.play.tsx is a play file, which is never shipped",
    );
  });

  it("refuses a Pro play file without the licence header", async () => {
    const base = item({ tier: "pro", props, settings: [{ prop: "size", label: "Size" }] });
    const bare = {
      ...base,
      extra: [...base.extra!, { path: "status-dot.play.tsx", content: PLAY }],
    };
    await expect(check([bare])).resolves.toContain(
      "status-dot/status-dot.play.tsx: pro play file must start with the licence notice header",
    );
  });

  it("refuses a play file without a Play component", async () => {
    const broken = withPlay([{ prop: "size", label: "Size" }], "export const Demo = 1;\n");
    await expect(check([broken])).resolves.toEqual([
      "status-dot/status-dot.play.tsx: must export a component named Play",
    ]);
  });
});

describe("what the panel is told about a setting", () => {
  it("takes the options, the default and the control from the prop", () => {
    const { settings } = resolveSettings({
      id: "button",
      props,
      settings: [
        { prop: "variant", label: "Look", start: "primary" },
        { prop: "size", label: "Size" },
      ],
    });
    expect(settings).toEqual([
      {
        prop: "variant",
        label: "Look",
        control: "looks",
        start: "primary",
        omit: "secondary",
        code: true,
        options: [
          { value: "primary", label: "Primary" },
          { value: "secondary", label: "Secondary" },
          { value: "ghost", label: "Ghost" },
          { value: "destructive", label: "Destructive" },
          { value: "soft", label: "Soft" },
          { value: "link", label: "Link" },
        ],
      },
      {
        prop: "size",
        label: "Size",
        control: "segments",
        start: "md",
        omit: "md",
        code: true,
        options: [
          { value: "sm", label: "S", name: "Small" },
          { value: "md", label: "M", name: "Medium" },
          { value: "lg", label: "L", name: "Large" },
        ],
      },
    ]);
  });

  // Intent: the ask for preview settings of the Rating badge: a rating that moves by half a star, and one
  // colour for the stars and one for the laurels.
  it("lets a rating move by halves and picks both colours of a badge from colour dots", () => {
    const { settings, errors } = resolveSettings({
      id: "rating-badge",
      props: [
        { name: "rating", type: "number", default: "5", notes: "From 0 to 5." },
        { name: "tone", type: '"gold" | "accent"', default: '"gold"', notes: "Stars." },
        { name: "laurelTone", type: '"gold" | "accent"', default: '"gold"', notes: "Laurels." },
      ],
      settings: [
        { prop: "rating", label: "Rating", range: [0, 5], step: 0.5 },
        { prop: "tone", label: "Star colour" },
        { prop: "laurelTone", label: "Laurel colour" },
      ],
    });
    expect(errors).toEqual([]);
    expect(settings[0]).toEqual({
      prop: "rating",
      label: "Rating",
      control: "number",
      start: 5,
      omit: 5,
      code: true,
      min: 0,
      max: 5,
      step: 0.5,
    });
    expect(settings.slice(1).map(({ prop, control }) => [prop, control])).toEqual([
      ["tone", "tones"],
      ["laurelTone", "tones"],
    ]);
  });
});
