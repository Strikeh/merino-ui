import { describe, expect, it } from "vitest";
import { buildRegistry } from "../src/build.js";
import { checkContract } from "../src/contract.js";
import { findMotionCssProblems } from "../src/lint-motion-css.js";
import { loadRegistry, type Item } from "../src/load.js";
import { manifestSchema } from "../src/schema.js";
import { check, item } from "./helpers.js";

const realRegistry = new URL("../../../registry", import.meta.url).pathname;

// Intent (task goal): a motion kind with 16 free recipes, installed to components/merino-ui/motion/.
const RECIPES = [
  "rise-in",
  "grow-from-trigger",
  "slide-from-edge",
  "fold-open",
  "list-enter-leave",
  "press",
  "check-draw",
  "error-nudge",
  "icon-swap",
  "busy-button",
  "number-tick",
  "text-swap",
  "skeleton-reveal",
  "sliding-indicator",
  "reorder-glide",
  "step-forward-back",
];

describe("the shipped motion recipes", () => {
  const { items, errors } = loadRegistry(realRegistry);
  const recipes = items.filter((i) => i.manifest.kind === "motion");

  it("include the sixteen the plan names, each free, and load without problems", () => {
    expect(errors).toEqual([]);
    // The kind may grow (Pro choreography); only the named sixteen are pinned to free.
    const named = recipes.filter((i) => RECIPES.includes(i.manifest.id));
    expect(named.map((i) => i.manifest.id).sort()).toEqual([...RECIPES].sort());
    expect(named.every((i) => i.manifest.tier === "free")).toBe(true);
  });

  it("install every file under components/merino-ui/motion/ as registry:ui", () => {
    const built = buildRegistry(items);
    const json = JSON.parse(built.public.get("r/rise-in.json") ?? "{}") as {
      type: string;
      files: { target: string; type: string }[];
    };
    expect(json.type).toBe("registry:ui");
    expect(json.files.map((f) => [f.target, f.type])).toEqual([
      ["components/merino-ui/motion/rise-in.css", "registry:ui"],
    ]);
  });
});

/** Appends the three switch blocks the foundation's pattern asks for: a reduced value for the system
 * setting and for data-motion="reduced", and "initial" on data-motion="full". */
const css = (body: string, reduced = "none", fallback = "opacity"): string => `${body}
[data-x] { transition-property: var(--w-props, ${fallback}); }
@media (prefers-reduced-motion: reduce) { :root:not([data-motion]) { --w-props: ${reduced}; } }
[data-motion="reduced"] { --w-props: ${reduced}; }
[data-motion="full"] { --w-props: initial; }
`;

describe("findMotionCssProblems", () => {
  const opts = { mayAnimateLayout: false };

  it("accepts opacity, transform and filter with both reduced branches", () => {
    const source = css(
      "[data-x] { transition-property: opacity, transform, filter; transition-duration: var(--merino-dur-base); }",
    );
    expect(findMotionCssProblems(source, opts)).toEqual([]);
  });

  it("names each property that is not opacity, transform or filter", () => {
    const source = css(
      "[data-x] { transition: width var(--merino-dur-base), color var(--merino-dur-base); }\n@keyframes k { to { background-color: red; } }",
    );
    expect(findMotionCssProblems(source, opts)).toEqual([
      "animates background-color; only opacity, transform and filter may move",
      "animates color; only opacity, transform and filter may move",
      "animates width; only opacity, transform and filter may move",
    ]);
  });

  it("lets only the recipes that open space animate height", () => {
    const source = css("[data-x] { transition-property: grid-template-rows; }");
    expect(findMotionCssProblems(source, opts)).toEqual([
      "animates grid-template-rows; only opacity, transform and filter may move (fold-open and list-enter-leave may animate height)",
    ]);
    expect(findMotionCssProblems(source, { mayAnimateLayout: true })).toEqual([]);
  });

  it("rejects transition all", () => {
    expect(
      findMotionCssProblems(css("[data-x] { transition: all var(--merino-dur-base); }"), opts),
    ).toEqual(["transitions all properties; name them"]);
  });

  it("requires both reduced-motion branches", () => {
    const source = "[data-x] { transition-property: opacity; }";
    expect(findMotionCssProblems(source, opts)).toEqual([
      "has no system-setting branch: @media (prefers-reduced-motion: reduce) { :root:not([data-motion]) { --custom: value } }",
      'has no [data-motion="reduced"] branch that sets a custom property',
    ]);
  });

  it("rejects reduced branches that cannot change anything", () => {
    // No rule reads the property the branches set.
    const unread = `[data-x] { transition-property: opacity; }
@media (prefers-reduced-motion: reduce) { :root:not([data-motion]) { --w-props: none; } }
[data-motion="reduced"] { --w-props: none; }
[data-motion="full"] { --w-props: initial; }`;
    expect(findMotionCssProblems(unread, opts)).toContain(
      "the system setting sets --w-props, which no rule reads",
    );
    // The reduced value is the full value.
    expect(findMotionCssProblems(css("", "opacity"), opts)).toContain(
      '[data-motion="reduced"] sets --w-props to its full-motion value',
    );
    // A full subtree inside a reduced one stays reduced without the reset.
    const noReset = css("").replace('[data-motion="full"] { --w-props: initial; }', "");
    expect(findMotionCssProblems(noReset, opts)).toContain(
      '[data-motion="full"] must reset --w-props to initial, or a full subtree inside reduced motion stays reduced',
    );
    // The two branches disagree.
    const split = css("").replace(
      '[data-motion="reduced"] { --w-props: none; }',
      '[data-motion="reduced"] { --w-props: opacity, transform; }',
    );
    expect(findMotionCssProblems(split, opts)).toContain(
      "the two reduced branches differ on --w-props",
    );
  });

  it("rejects a time or an easing that is not a token", () => {
    for (const declaration of [
      "transition-duration: .2s",
      "transition-duration: 200ms",
      "transition-delay: 0.1s",
      "animation-duration: calc(var(--merino-dur-base) + 50ms)",
      "transition-timing-function: ease",
      "transition-timing-function: cubic-bezier(0, 0, 1, 1)",
      "animation: k 1s linear",
      "transition: opacity var(--merino-dur-base) ease-out",
      "transition-duration: var(--merino-dur-base, 200ms)",
      "transition-timing-function: var(--merino-ease-standard, ease-out)",
      "--local-duration: 200ms",
    ]) {
      expect(
        findMotionCssProblems(css(`[data-x] { ${declaration}; }`), opts).filter((p) =>
          p.startsWith("writes a time or easing"),
        ),
        declaration,
      ).toHaveLength(1);
    }
    expect(
      findMotionCssProblems(
        css(
          "[data-x] { transition-duration: calc(var(--merino-dur-base) * 2); transition-timing-function: var(--merino-ease-standard); animation-delay: calc(var(--i, 0) * var(--merino-dur-fast)); }",
        ),
        opts,
      ),
    ).toEqual([]);
  });

  it("rejects a selector list in which one arm loops outside the busy state", () => {
    const list = css(
      '[data-x][aria-busy="true"], [data-y] { animation: k var(--merino-dur-slow) var(--merino-ease-standard) infinite; }\n@keyframes k { 50% { opacity: 0.5; } }',
    );
    expect(findMotionCssProblems(list, opts)).toEqual([
      '"[data-x][aria-busy="true"], [data-y]" loops outside [aria-busy="true"]; a loop may only run while work is pending',
    ]);
  });

  it("rejects a reduced value that is read only by a declaration that moves nothing", () => {
    const unrelated = `[data-x] { transition-property: opacity; color: var(--w-color, red); }
@media (prefers-reduced-motion: reduce) { :root:not([data-motion]) { --w-color: blue; } }
[data-motion="reduced"] { --w-color: blue; }
[data-motion="full"] { --w-color: initial; }`;
    expect(findMotionCssProblems(unrelated, opts)).toContain(
      "the system setting sets --w-color, which no rule reads",
    );
  });

  it("does not count an alias no motion declaration reads as a reader of a reduced value", () => {
    const orphan = `[data-x] { --w-alias: var(--w-travel, 1); transition-property: opacity; }
@media (prefers-reduced-motion: reduce) { :root:not([data-motion]) { --w-travel: 0; } }
[data-motion="reduced"] { --w-travel: 0; }
[data-motion="full"] { --w-travel: initial; }`;
    expect(findMotionCssProblems(orphan, opts)).toContain(
      "the system setting sets --w-travel, which no rule reads",
    );
    const used = orphan.replace(
      "transition-property: opacity;",
      "transform: translate(calc(var(--w-alias) * 1px));",
    );
    expect(findMotionCssProblems(used, opts).filter((p) => p.includes("--w-travel"))).toEqual([]);
  });

  it("rejects a reduced property list that still moves transform", () => {
    const kept = css("", "opacity, transform", "opacity, transform, filter");
    expect(findMotionCssProblems(kept, opts)).toContain(
      "a reduced switch keeps transform in the transition list --w-props; reduced motion may only fade",
    );
  });

  it("allows an endless loop only while busy, never as a state on load", () => {
    const loop = (selector: string) =>
      css(
        `${selector} { animation: k var(--merino-dur-slow) var(--merino-ease-standard) infinite; }\n@keyframes k { 50% { opacity: 0.5; } }`,
      );
    expect(findMotionCssProblems(loop('[data-x][aria-busy="true"]'), opts)).toEqual([]);
    for (const selector of ["[data-x]", "[data-merino-busy]", '[data-x][data-state="busy"]'])
      expect(findMotionCssProblems(loop(selector), opts), selector).toEqual([
        `"${selector}" loops outside [aria-busy="true"]; a loop may only run while work is pending`,
      ]);
  });

  it("ignores a property named only in a comment", () => {
    const source = css(
      "/* width is not animated here */ [data-x] { transition-property: opacity; }",
    );
    expect(findMotionCssProblems(source, opts)).toEqual([]);
  });
});

function recipe(files: { css: string }, overrides: Parameters<typeof item>[0] = {}): Item {
  const base = item(
    {
      id: "wobble",
      kind: "motion",
      category: "motion",
      files: [{ path: "wobble.css", target: "components/merino-ui/motion/wobble.css" }],
      registryDependencies: ["merino-ui-foundation"],
      motion: "Fades over --merino-dur-base. With reduced motion it only fades.",
      motionGroup: "feedback",
      timeline: [{ property: "opacity", token: "--merino-dur-base", phase: "change" }],
      related: ["merino-ui-core", "merino-ui-foundation"],
      ...overrides,
    },
    files.css,
  );
  return base;
}

const goodCss = css(
  "[data-x] { transition-property: opacity; transition-duration: var(--merino-dur-base); transition-timing-function: var(--merino-ease-standard); }",
);

describe("registry check for motion items", () => {
  it("passes a recipe that uses tokens, moves opacity and has both reduced branches", async () => {
    expect(await check([recipe({ css: goodCss })])).toEqual([]);
  });

  it("fails a raw millisecond duration and a raw cubic-bezier", async () => {
    const bad = css(
      "[data-x] { transition-property: opacity; transition-duration: 200ms; transition-timing-function: cubic-bezier(0.2, 0, 0, 1); }",
    );
    const errors = await check([recipe({ css: bad })]);
    // The stylesheet check owns CSS timings, so each declaration is reported once.
    expect(errors.filter((e) => e.includes("instead of a motion token"))).toEqual([
      "wobble/wobble.css: writes a time or easing instead of a motion token (transition-duration: 200ms)",
      "wobble/wobble.css: writes a time or easing instead of a motion token (transition-timing-function: cubic-bezier(0.2, 0, 0, 1))",
    ]);
    expect(errors.filter((e) => e.includes("use a motion token"))).toEqual([]);
  });

  it("fails a file that installs outside components/merino-ui/motion/", async () => {
    const stray = recipe(
      { css: goodCss },
      { files: [{ path: "wobble.css", target: "components/merino-ui/wobble.css" }] },
    );
    expect(await check([stray])).toEqual([
      "wobble/wobble.css: installs outside components/merino-ui/motion/",
    ]);
  });

  it("fails a recipe that ships no stylesheet", async () => {
    const none = recipe(
      { css: goodCss },
      { files: [{ path: "wobble.tsx", target: "components/merino-ui/motion/wobble.tsx" }] },
    );
    expect(await check([none])).toContain("wobble: ships no stylesheet; a recipe is its CSS");
  });

  it("fails a manifest that does not describe the reduced-motion behaviour", async () => {
    expect(
      await check([recipe({ css: goodCss }, { motion: "Fades over --merino-dur-base." })]),
    ).toEqual(["wobble: manifest motion must describe the reduced-motion behaviour"]);
  });

  it("verifies every usedBy id is an item of the registry", async () => {
    const button = item({ id: "button" });
    expect(await check([recipe({ css: goodCss }, { usedBy: ["button"] }), button])).toEqual([]);
    expect(await check([recipe({ css: goodCss }, { usedBy: ["ghost"] })])).toEqual([
      'wobble: usedBy item "ghost" is not in this registry',
    ]);
  });

  it("rejects usedBy on an item that is not a motion recipe, and a recipe naming itself", async () => {
    expect(await check([item({ id: "button", usedBy: ["button"] })])).toEqual([
      "button: usedBy belongs to motion items only",
    ]);
    expect(await check([recipe({ css: goodCss }, { usedBy: ["wobble"] })])).toEqual([
      "wobble: usedBy lists the item itself",
    ]);
  });

  // Intent (task goal): a timeline of each moving property with its token and duration; a row can
  // only name a token the recipe's stylesheet reads, so the timeline cannot drift from the CSS.
  it("requires a timeline whose tokens the stylesheet reads", async () => {
    expect(await check([recipe({ css: goodCss }, { timeline: [] })])).toEqual([
      "wobble: timeline lists no moving property",
    ]);
    const stale = [{ property: "opacity", token: "--merino-dur-slow", phase: "change" as const }];
    expect(await check([recipe({ css: goodCss }, { timeline: stale })])).toEqual([
      "wobble: timeline token --merino-dur-slow is not read by the recipe's stylesheet",
    ]);
    const delayed = [
      {
        property: "opacity",
        token: "--merino-dur-base",
        phase: "enter" as const,
        delayToken: "--merino-dur-fast",
      },
    ];
    expect(await check([recipe({ css: goodCss }, { timeline: delayed })])).toEqual([
      "wobble: timeline token --merino-dur-fast is not read by the recipe's stylesheet",
    ]);
  });

  it("requires the gallery group", async () => {
    expect(await check([recipe({ css: goodCss }, { motionGroup: undefined })])).toEqual([
      "wobble: motionGroup is missing",
    ]);
  });

  it("requires the manifest to say so when a recipe animates height", async () => {
    const fold = css(
      "[data-x] { transition-property: grid-template-rows; transition-duration: var(--merino-dur-base); }",
    );
    const overrides = {
      id: "fold-open",
      files: [{ path: "fold-open.css", target: "components/merino-ui/motion/fold-open.css" }],
    };
    expect(
      await check([
        recipe({ css: fold }, { ...overrides, motion: "Opens. With reduced motion it jumps." }),
      ]),
    ).toEqual(["fold-open: animates height, so manifest motion must say so"]);
    expect(
      await check([
        recipe(
          { css: fold },
          { ...overrides, motion: "Animates height. With reduced motion it jumps." },
        ),
      ]),
    ).toEqual([]);
  });
});

describe("manifest schema usedBy", () => {
  it("is optional and takes kebab-case item ids only", () => {
    const base = {
      ...recipe({ css: goodCss }).manifest,
    };
    expect(manifestSchema.safeParse(base).success).toBe(true);
    expect(manifestSchema.safeParse({ ...base, usedBy: ["Not Kebab"] }).success).toBe(false);
  });
});

describe("motion contract", () => {
  const checklist = JSON.stringify({
    contract: 1,
    checks: {
      behavior: "wobble.test.tsx",
      reducedMotion: "wobble.test.tsx",
      demo: "wobble.demo.tsx",
    },
  });
  const testFile = `describe("behavior", () => { it("a", () => {}); });\ndescribe("reduced motion", () => { it("b", () => {}); });\n`;
  const demoFile = "export function Demo() {}\n";
  const withExtra = (extra: { path: string; content: string }[]): Item => ({
    ...recipe({ css: goodCss }),
    extra,
  });

  it("passes a recipe whose checklist points at a behaviour test, a reduced-motion test and a demo", () => {
    const motion = withExtra([
      { path: "checklist.json", content: checklist },
      { path: "wobble.test.tsx", content: testFile },
      { path: "wobble.demo.tsx", content: demoFile },
    ]);
    expect(checkContract([motion], { baselines: new Set() })).toEqual([]);
  });

  it("fails a recipe without a reduced-motion test, and needs no visual baselines", () => {
    const motion = withExtra([
      { path: "checklist.json", content: checklist },
      { path: "wobble.test.tsx", content: 'describe("behavior", () => { it("a", () => {}); });\n' },
      { path: "wobble.demo.tsx", content: demoFile },
    ]);
    expect(checkContract([motion], { baselines: new Set() })).toEqual([
      'wobble: wobble.test.tsx lacks evidence for "reducedMotion": a describe("reduced motion")',
    ]);
  });

  it("fails a recipe without a checklist", () => {
    expect(checkContract([withExtra([])], { baselines: new Set() })).toEqual([
      "wobble: checklist.json is missing",
    ]);
  });
});
