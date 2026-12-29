import { z } from "zod";
import type { Item } from "./load.js";
import { findRawMotion } from "./lint-motion.js";

/**
 * The component contract (docs/contract.md) as checks. A component is done when its folder holds a
 * checklist whose every entry points at real evidence, its source follows the source rules and
 * every visual baseline exists. Blocks and screens follow the same evidence rules and are built
 * from registry components instead of Base UI directly. Templates get their own contract later.
 */
export const CONTRACT_VERSION = 1;

export const viewports = [360, 768, 1280] as const;
export const themes = ["light", "dark"] as const;

/** Baselines every component needs, relative to the snapshot folder, without the extension. */
export function baselineNames(id: string): string[] {
  return [
    ...themes.flatMap((theme) => viewports.map((width) => `${id}/${theme}-${width}`)),
    `${id}/reduced-light-1280`,
  ];
}

/** What each checklist entry must hold: the file kind and a marker proving it is not empty. */
export const checklistEntries = {
  contract: { in: "test", marker: /\bdescribeContract\(/, say: "call describeContract(...)" },
  interaction: {
    in: "test",
    marker: /\bdescribe\(\s*"interaction"/,
    say: 'a describe("interaction")',
  },
  keyboard: { in: "test", marker: /\bdescribe\(\s*"keyboard"/, say: 'a describe("keyboard")' },
  axe: { in: "test", marker: /\bdescribe\(\s*"axe"/, say: 'a describe("axe")' },
  themeOverride: { in: "demo", marker: /\bexport const themeProbe\b/, say: "export themeProbe" },
  keyboardPath: { in: "demo", marker: /\bexport const keyboardPath\b/, say: "export keyboardPath" },
  visual: {
    in: "demo",
    marker: /\bexport function Demo\b|\bexport const Demo\b/,
    say: "export Demo",
  },
} as const;

export type ChecklistId = keyof typeof checklistEntries;

const checklistSchema = z.strictObject({
  $schema: z.string().optional(),
  contract: z.literal(CONTRACT_VERSION),
  /** Interactive items must use Base UI and document their keyboard behaviour. */
  interactive: z.boolean(),
  checks: z.strictObject(
    Object.fromEntries(
      (Object.keys(checklistEntries) as ChecklistId[]).map((id) => [id, z.string().min(1)]),
    ) as Record<ChecklistId, z.ZodString>,
  ),
});

export interface ContractContext {
  /** Baseline names (without extension) that exist on disk. */
  baselines: ReadonlySet<string>;
}

const SKIPPED_TEST =
  /\b(?:it|test|describe)(?:\.\w+)*\.(?:skip|skipIf|runIf|todo|only|fails)\b|\bxit\(|\bxdescribe\(/;

/** The text between the parentheses of the call that starts at `start`, or "" when unbalanced. */
function callBody(source: string, start: number): string {
  const open = source.indexOf("(", start);
  let depth = 0;
  for (let i = open; i < source.length; i++) {
    if (source[i] === "(") depth++;
    else if (source[i] === ")" && --depth === 0) return source.slice(open + 1, i);
  }
  return "";
}

const TEST_CALL = /\b(?:it|test)(?:\.each\([^)]*\))?\(/;

function find(item: Item, rel: string): string | undefined {
  return item.extra?.find((f) => f.path === rel)?.content;
}

const motionChecklistSchema = z.strictObject({
  $schema: z.string().optional(),
  contract: z.literal(CONTRACT_VERSION),
  checks: z.strictObject({
    behavior: z.string().min(1),
    reducedMotion: z.string().min(1),
    demo: z.string().min(1),
  }),
});

/** What each entry of a motion recipe's checklist must hold. */
const motionEntries = {
  behavior: { in: "test", marker: /\bdescribe\(\s*"behavior"/, say: 'a describe("behavior")' },
  reducedMotion: {
    in: "test",
    marker: /\bdescribe\(\s*"reduced motion"/,
    say: 'a describe("reduced motion")',
  },
  demo: {
    in: "demo",
    marker: /\bexport function Demo\b|\bexport const Demo\b/,
    say: "export Demo",
  },
} as const;

/** A recipe is done when its checklist points at a test of its behaviour, one of its reduced branch and a demo. */
function checkMotionContract(item: Item): string[] {
  const id = item.manifest.id;
  const errors: string[] = [];
  const fail = (message: string): void => void errors.push(`${id}: ${message}`);
  const raw = find(item, "checklist.json");
  if (raw === undefined) return [`${id}: checklist.json is missing`];
  let parsed: z.ZodSafeParseResult<z.infer<typeof motionChecklistSchema>>;
  try {
    parsed = motionChecklistSchema.safeParse(JSON.parse(raw));
  } catch {
    return [`${id}: checklist.json is not valid JSON`];
  }
  if (!parsed.success)
    return parsed.error.issues.map(
      (issue) => `${id}: checklist.json ${issue.path.join(".") || "(root)"}: ${issue.message}`,
    );
  for (const entry of Object.keys(motionEntries) as Array<keyof typeof motionEntries>) {
    const rule = motionEntries[entry];
    const file = parsed.data.checks[entry];
    const content = find(item, file);
    if (content === undefined) {
      fail(`checklist "${entry}" names ${file}, which is not in the item folder`);
      continue;
    }
    const expectedFile = rule.in === "test" ? `${id}.test.tsx` : `${id}.demo.tsx`;
    if (file !== expectedFile) fail(`checklist "${entry}" must point at ${expectedFile}`);
    if (!rule.marker.test(content)) fail(`${file} lacks evidence for "${entry}": ${rule.say}`);
    if (rule.in === "test") {
      const at = content.search(rule.marker);
      if (at >= 0 && !TEST_CALL.test(callBody(content, at)))
        fail(`${file} has a "${entry}" describe with no test inside it`);
      if (SKIPPED_TEST.test(content))
        fail(`${file} skips or isolates a test; every checklist test must run`);
    }
  }
  return errors;
}

/** Contract problems for every component item; empty means the contract holds. */
export function checkContract(items: Item[], context: ContractContext): string[] {
  const errors: string[] = [];
  const kindOf = new Map(items.map((i) => [i.manifest.id, i.manifest.kind]));
  for (const item of items) {
    const kind = item.manifest.kind;
    if (kind === "motion") {
      errors.push(...checkMotionContract(item));
      continue;
    }
    if (kind !== "component" && kind !== "block" && kind !== "screen") continue;
    const id = item.manifest.id;
    const fail = (message: string): void => void errors.push(`${id}: ${message}`);

    const raw = find(item, "checklist.json");
    if (raw === undefined) {
      fail("checklist.json is missing");
      continue;
    }
    let parsed: z.ZodSafeParseResult<z.infer<typeof checklistSchema>>;
    try {
      parsed = checklistSchema.safeParse(JSON.parse(raw));
    } catch {
      fail("checklist.json is not valid JSON");
      continue;
    }
    if (!parsed.success) {
      for (const issue of parsed.error.issues)
        fail(`checklist.json ${issue.path.join(".") || "(root)"}: ${issue.message}`);
      continue;
    }
    const checklist = parsed.data;

    const skipReported = new Set<string>();
    for (const entry of Object.keys(checklistEntries) as ChecklistId[]) {
      const rule = checklistEntries[entry];
      const file = checklist.checks[entry];
      const content = find(item, file);
      if (content === undefined) {
        fail(`checklist "${entry}" names ${file}, which is not in the item folder`);
        continue;
      }
      const expectedFile = rule.in === "test" ? `${id}.test.tsx` : `${id}.demo.tsx`;
      if (file !== expectedFile) fail(`checklist "${entry}" must point at ${expectedFile}`);
      if (!rule.marker.test(content)) fail(`${file} lacks evidence for "${entry}": ${rule.say}`);
      if (entry !== "contract" && rule.in === "test") {
        const at = content.search(rule.marker);
        if (at >= 0 && !TEST_CALL.test(callBody(content, at)))
          fail(`${file} has a "${entry}" describe with no test inside it`);
      }
      if (rule.in === "test" && SKIPPED_TEST.test(content) && !skipReported.has(file)) {
        skipReported.add(file);
        fail(`${file} skips or isolates a test; every checklist test must run`);
      }
    }

    for (const name of baselineNames(id)) {
      if (!context.baselines.has(name)) fail(`visual baseline ${name} is missing`);
    }

    // Docs: the schema already requires every field; the contract adds what agents rely on.
    const { manifest } = item;
    const documented = new Set(manifest.props.map((p) => p.name));
    for (const name of ["className", "ref"]) {
      if (!documented.has(name)) fail(`manifest props must document "${name}"`);
    }
    if (checklist.interactive && manifest.keyboard.length === 0)
      fail("an interactive item must document its keyboard behaviour");
    if (!/^none\b/i.test(manifest.motion) && !/reduced/i.test(manifest.motion))
      fail("manifest motion must describe the reduced-motion behaviour");
    if (!manifest.registryDependencies.includes("merino-ui-foundation"))
      fail("registryDependencies must include merino-ui-foundation");
    // A block or screen composes the library instead of rebuilding behaviour, so a change to a
    // component reaches every block that uses it. A screen may compose blocks alone, since those
    // are themselves built from components.
    if (kind === "block" || kind === "screen") {
      const parts = kind === "block" ? ["component"] : ["component", "block"];
      if (!manifest.registryDependencies.some((dep) => parts.includes(kindOf.get(dep) ?? "")))
        fail(
          `a ${kind} is built from at least one ${parts.join(" or ")}: list it in registryDependencies`,
        );
    }

    for (const file of item.files) {
      if (!/\.tsx?$/.test(file.path)) continue;
      const source = file.content;
      if (/\bforwardRef\b/.test(source))
        fail(`${file.path}: ref is a prop in React 19; drop forwardRef`);
      // A .ts file holds logic without elements (sorting, calendar maths); only a .tsx file renders.
      if (file.path.endsWith(".tsx")) {
        if (!/\bdata-slot=/.test(source) && !/["']data-slot["']/.test(source))
          fail(`${file.path}: elements need a data-slot styling hook`);
        if (!/\bcn\(/.test(source)) fail(`${file.path}: merge className with cn(...)`);
        if (
          kind === "component" &&
          checklist.interactive &&
          !/from\s+["']@base-ui\/react[/"]/.test(source)
        )
          fail(`${file.path}: interactive behaviour comes from Base UI primitives`);
      }
      // Path data holds curve commands such as "3s", which read as a time.
      if (manifest.artwork?.files.includes(file.path)) continue;
      for (const v of findRawMotion(source))
        fail(`${file.path}:${v.line}: ${v.why} "${v.text}"; use a motion token`);
    }
  }
  return errors;
}
