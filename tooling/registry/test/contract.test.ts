import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { baselineNames, checkContract } from "../src/contract.js";
import { readBaselines } from "../src/baselines.js";
import { loadRegistry, type Item } from "../src/load.js";
import { manifest } from "./helpers.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

const goodSource = `import { Button } from "@base-ui/react/button";
import { cn } from "@merino-ui/core";
export function Widget() { return <Button data-slot="widget" className={cn("a")} />; }
`;
const testFile = `describeContract({});\ndescribe("interaction", () => { it("a", () => {}); });\ndescribe("keyboard", () => { it("b", () => {}); });\ndescribe("axe", () => { it("c", () => {}); });\n`;
const demoFile = `export function Demo() {}\nexport const themeProbe = {};\nexport const keyboardPath = [];\n`;
const checklist = JSON.stringify({
  contract: 1,
  interactive: true,
  checks: {
    contract: "widget.test.tsx",
    interaction: "widget.test.tsx",
    keyboard: "widget.test.tsx",
    axe: "widget.test.tsx",
    themeOverride: "widget.demo.tsx",
    keyboardPath: "widget.demo.tsx",
    visual: "widget.demo.tsx",
  },
});

interface Parts {
  source?: string;
  test?: string;
  demo?: string;
  checklist?: string | null;
  props?: string[];
  motion?: string;
}

function widget(parts: Parts = {}): Item {
  const extra = [
    { path: "widget.test.tsx", content: parts.test ?? testFile },
    { path: "widget.demo.tsx", content: parts.demo ?? demoFile },
  ];
  if (parts.checklist !== null)
    extra.push({ path: "checklist.json", content: parts.checklist ?? checklist });
  return {
    manifest: manifest({
      id: "widget",
      files: [{ path: "widget.tsx" }],
      registryDependencies: ["merino-ui-foundation"],
      props: (parts.props ?? ["className", "ref"]).map((name) => ({ name, notes: "x" })),
      keyboard: [{ keys: "Tab", action: "Moves focus." }],
      motion: parts.motion ?? "Fades over --merino-dur-fast; with reduced motion it stays still.",
    }),
    dir: "/registry/components/widget",
    files: [{ path: "widget.tsx", content: parts.source ?? goodSource }],
    usage: { path: "usage.tsx", content: "" },
    extra,
  };
}

const context = { baselines: new Set(baselineNames("widget")) };
const problems = (item: Item, baselines = context.baselines) =>
  checkContract([item], { baselines });

describe("component contract", () => {
  it("passes a component that has every piece of evidence", () => {
    expect(problems(widget())).toEqual([]);
  });

  // Intent: a store's badge keeps the geometry of its owner's file, whose curves hold text like "3s".
  it("reads no time in the path data of an artwork file, and still reads one beside it", () => {
    const item = widget({ source: `${goodSource}const slow = "opacity 200ms";\n` });
    item.manifest.files.push({ path: "badge.ts" });
    item.files.push({
      path: "badge.ts",
      content: 'export const d = "M0 0c0 1 1 3 2 3s.5 1 1 1";\n',
    });
    item.manifest.artwork = {
      files: ["badge.ts"],
      note: "The badge belongs to its store.",
      owners: [{ name: "Store badge", url: "https://store.test/rules", rules: ["Keep it whole."] }],
    };
    expect(problems(item)).toEqual([
      'widget: widget.tsx:4: raw time value "200ms"; use a motion token',
    ]);
  });

  it("requires a checklist file and valid JSON in it", () => {
    expect(problems(widget({ checklist: null }))).toEqual(["widget: checklist.json is missing"]);
    expect(problems(widget({ checklist: "{" }))).toEqual([
      "widget: checklist.json is not valid JSON",
    ]);
  });

  it("fails when a checklist entry points at a file that is not there or lacks the evidence", () => {
    const parsed = JSON.parse(checklist) as { checks: Record<string, string> };
    const missing = JSON.stringify({
      ...parsed,
      checks: { ...parsed.checks, axe: "other.test.tsx" },
    });
    expect(problems(widget({ checklist: missing })).join("\n")).toContain(
      'checklist "axe" names other.test.tsx',
    );
    expect(
      problems(
        widget({
          test: 'describeContract({});\ndescribe("interaction", () => { it("a", () => {}); });\ndescribe("keyboard", () => { it("b", () => {}); });',
        }),
      ).join("\n"),
    ).toContain('lacks evidence for "axe"');
    expect(
      problems(widget({ demo: "export function Demo() {}\nexport const themeProbe = {};" })).join(
        "\n",
      ),
    ).toContain('lacks evidence for "keyboardPath"');
  });

  it("fails when a checklist test is skipped or isolated", () => {
    const skipped = `${testFile}it.skip("x", () => {});`;
    const skippedProblems = problems(widget({ test: skipped }));
    expect(skippedProblems).toEqual([
      "widget: widget.test.tsx skips or isolates a test; every checklist test must run",
    ]);
    expect(
      problems(widget({ test: `${testFile}describe.only("x", () => {});` })).join("\n"),
    ).toContain("skips or isolates a test");
  });

  it("fails when a named describe holds no test, or a skip hides behind skipIf", () => {
    const empty = testFile.replace(
      'describe("keyboard", () => { it("b", () => {}); });',
      'describe("keyboard", () => {});',
    );
    expect(problems(widget({ test: empty }))).toEqual([
      'widget: widget.test.tsx has a "keyboard" describe with no test inside it',
    ]);
    for (const skip of [
      'it.skipIf(true)("x", () => {});',
      'test.concurrent.skip("x", () => {});',
      'it.runIf(false)("x", () => {});',
    ])
      expect(problems(widget({ test: `${testFile}${skip}` })).join("\n")).toContain(
        "skips or isolates a test",
      );
  });

  it("fails an interactive item without keyboard docs or the foundation dependency", () => {
    const base = widget();
    const noKeys = { ...base, manifest: { ...base.manifest, keyboard: [] } };
    expect(problems(noKeys)).toEqual([
      "widget: an interactive item must document its keyboard behaviour",
    ]);
    const noFoundation = { ...base, manifest: { ...base.manifest, registryDependencies: [] } };
    expect(problems(noFoundation)).toEqual([
      "widget: registryDependencies must include merino-ui-foundation",
    ]);
  });

  it("fails for every visual baseline that is missing", () => {
    const some = new Set(baselineNames("widget").filter((n) => n !== "widget/dark-768"));
    expect(problems(widget(), some)).toEqual([
      "widget: visual baseline widget/dark-768 is missing",
    ]);
    expect(problems(widget(), new Set())).toHaveLength(7);
  });

  it("fails when the docs miss className or ref, or leave out the reduced-motion behaviour", () => {
    expect(problems(widget({ props: ["ref"] }))).toEqual([
      'widget: manifest props must document "className"',
    ]);
    expect(problems(widget({ motion: "Fades quickly." }))).toEqual([
      "widget: manifest motion must describe the reduced-motion behaviour",
    ]);
    expect(problems(widget({ motion: "None." }))).toEqual([]);
  });

  it("fails on forwardRef, a missing data-slot, a missing cn and a missing Base UI import", () => {
    const bad = `import { forwardRef } from "react";\nexport const Widget = forwardRef(() => <div />);\n`;
    const text = problems(widget({ source: bad })).join("\n");
    expect(text).toContain("drop forwardRef");
    expect(text).toContain("data-slot styling hook");
    expect(text).toContain("merge className with cn");
    expect(text).toContain("comes from Base UI primitives");
  });

  it("holds a logic-only .ts file to the motion rule but not to the element rules (intent: items may split pure logic from the component)", () => {
    const item = widget();
    item.manifest.files.push({ path: "widget-model.ts" });
    item.files.push({
      path: "widget-model.ts",
      content: "export const sum = (a: number, b: number) => a + b;\n",
    });
    expect(problems(item)).toEqual([]);
    item.files[1]!.content = 'export const bad = "duration-200";\n';
    expect(problems(item).join("\n")).toContain("widget-model.ts:1: raw duration or delay utility");
  });

  it("fails on a raw motion value in the source", () => {
    const source = goodSource.replace('cn("a")', 'cn("a duration-200")');
    expect(problems(widget({ source })).join("\n")).toContain("raw duration or delay utility");
  });

  it("ignores templates, which have no contract yet", () => {
    const template = {
      ...widget({ checklist: null }),
      manifest: manifest({ id: "widget", kind: "template" }),
    };
    expect(problems(template)).toEqual([]);
  });
});

describe("block and screen contract", () => {
  const button = {
    ...widget(),
    manifest: manifest({
      id: "button",
      kind: "component",
      registryDependencies: ["merino-ui-foundation"],
    }),
  };
  const block = (
    kind: "block" | "screen",
    dependsOn = ["merino-ui-foundation", "button"],
    source = composed,
  ) => {
    const base = widget({ source });
    return {
      ...base,
      manifest: { ...base.manifest, kind, registryDependencies: dependsOn },
    };
  };
  // A block takes its behaviour from a registry component, so it never imports Base UI itself.
  const composed = `import { Button } from "../../components/button/button";
import { cn } from "@merino-ui/core";
export function Widget() { return <section data-slot="widget" className={cn("a")}><Button /></section>; }
`;
  // The component only has to exist as a dependency; its own problems are not under test here.
  const check = (item: Item, baselines = context.baselines) =>
    checkContract([button, item], { baselines }).filter((line) => line.startsWith("widget:"));

  it("passes a block and a screen that compose a component and have every piece of evidence", () => {
    expect(check(block("block"))).toEqual([]);
    expect(check(block("screen"))).toEqual([]);
  });

  it("does not ask a block for a direct Base UI import", () => {
    expect(check(block("block"))).toEqual([]);
    expect(problems(widget({ source: composed }))).toEqual([
      "widget: widget.tsx: interactive behaviour comes from Base UI primitives",
    ]);
  });

  it("fails a block or screen that lists no component in registryDependencies", () => {
    expect(check(block("block", ["merino-ui-foundation"]))).toEqual([
      "widget: a block is built from at least one component: list it in registryDependencies",
    ]);
    expect(check(block("screen", ["merino-ui-foundation"]))).toEqual([
      "widget: a screen is built from at least one component or block: list it in registryDependencies",
    ]);
  });

  it("lets a screen compose a block alone but not a block compose a block", () => {
    const section = {
      ...button,
      manifest: { ...button.manifest, id: "section", kind: "block" as const },
    };
    const run = (kind: "block" | "screen") =>
      checkContract([section, block(kind, ["merino-ui-foundation", "section"])], {
        baselines: context.baselines,
      }).filter((line) => line.startsWith("widget:"));
    expect(run("screen")).toEqual([]);
    expect(run("block")).toEqual([
      "widget: a block is built from at least one component: list it in registryDependencies",
    ]);
  });

  it("holds a block to the same evidence: checklist and baselines", () => {
    expect(check({ ...block("block"), extra: [] })).toEqual(["widget: checklist.json is missing"]);
    expect(check(block("block"), new Set())).toHaveLength(7);
  });
});

describe("the real registry", () => {
  it("follows the contract for every component, with every baseline on disk", () => {
    const { items, errors } = loadRegistry(path.join(root, "registry"));
    expect(errors).toEqual([]);
    expect(checkContract(items, { baselines: readBaselines(root) })).toEqual([]);
  });
});
