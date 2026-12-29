/**
 * Rules for the CSS a motion recipe ships. The component lint (lint-motion.ts) already rejects raw
 * times and easings; these add what only a stylesheet can show: which properties move, whether the
 * reduced-motion switches exist and change something, and that nothing loops by itself.
 */

/** Properties a recipe may animate. `translate`, `scale` and `rotate` are the individual forms of transform. */
export const MOTION_PROPERTIES: ReadonlySet<string> = new Set([
  "opacity",
  "transform",
  "filter",
  "translate",
  "scale",
  "rotate",
]);

/** Layout properties that only recipes which open or close space may animate, and must say so. */
export const LAYOUT_PROPERTIES: ReadonlySet<string> = new Set(["height", "grid-template-rows"]);

interface Block {
  header: string;
  body: string;
  children: Block[];
}

function stripComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, "");
}

/** Splits CSS into nested blocks; declarations of a block are the text outside its child blocks. */
function parseBlocks(css: string): Block[] {
  const blocks: Block[] = [];
  let depth = 0;
  let headerStart = 0;
  let bodyStart = 0;
  let header = "";
  for (let i = 0; i < css.length; i++) {
    const char = css[i];
    if (char === "{") {
      if (depth === 0) {
        header = css.slice(headerStart, i).trim();
        bodyStart = i + 1;
      }
      depth++;
    } else if (char === "}") {
      depth--;
      if (depth === 0) {
        const inner = css.slice(bodyStart, i);
        const children = parseBlocks(inner);
        blocks.push({ header, body: ownDeclarations(inner), children });
        headerStart = i + 1;
      }
    }
  }
  return blocks;
}

/** Declarations that sit directly in a block: text with nested { ... } removed. */
function ownDeclarations(inner: string): string {
  let out = "";
  let depth = 0;
  let pending = "";
  for (const char of inner) {
    if (char === "{") {
      depth++;
      pending = "";
    } else if (char === "}") {
      depth--;
    } else if (depth === 0) {
      pending += char;
      if (char === ";") {
        out += pending;
        pending = "";
      }
    }
  }
  return out + pending;
}

function walk(
  blocks: Block[],
  visit: (block: Block, ancestors: Block[]) => void,
  up: Block[] = [],
) {
  for (const block of blocks) {
    visit(block, up);
    walk(block.children, visit, [...up, block]);
  }
}

function declarations(body: string): Array<{ name: string; value: string }> {
  return body
    .split(";")
    .map((part) => part.trim())
    .filter(Boolean)
    .flatMap((part) => {
      const colon = part.indexOf(":");
      return colon < 0
        ? []
        : [
            {
              name: part.slice(0, colon).trim().toLowerCase(),
              value: part.slice(colon + 1).trim(),
            },
          ];
    });
}

const topLevelCommas = (value: string): string[] => {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < value.length; i++) {
    if (value[i] === "(") depth++;
    else if (value[i] === ")") depth--;
    else if (value[i] === "," && depth === 0) {
      parts.push(value.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(value.slice(start));
  return parts.map((p) => p.trim()).filter(Boolean);
};

const NOT_A_PROPERTY =
  /^(?:linear|ease|ease-in|ease-out|ease-in-out|step-start|step-end|none|initial|inherit|unset|allow-discrete|normal)$/;

/** The properties of one `transition` shorthand layer: the first plain word that is not a keyword. */
function shorthandProperty(layer: string): string | undefined {
  const withoutFunctions = layer.replace(/[a-z-]+\((?:[^()]|\([^()]*\))*\)/gi, " ");
  return withoutFunctions
    .split(/\s+/)
    .find((word) => /^[a-z][a-z-]*$/i.test(word) && !NOT_A_PROPERTY.test(word));
}

const VAR_CALL = /var\(\s*(--[\w-]+)\s*(?:,\s*((?:[^()]|\([^()]*\))*))?\)/g;

/** Replaces every `var(--name, fallback)` with its fallback text, so a raw value hidden in a fallback is still read. */
function unwrapVars(value: string): string {
  let out = value;
  for (let previous = ""; previous !== out;) {
    previous = out;
    out = out.replace(/var\(\s*--[\w-]+\s*(?:,((?:[^()]|\([^()]*\))*))?\)/g, " $1 ");
  }
  return out;
}

const MOTION_DECLARATION =
  /^(?:transition|animation|transform|translate|scale|rotate|opacity|filter)/;

const TIME_LITERAL = /(?:^|[\s,(*/+-])\.?\d*\.?\d+m?s\b/;
const EASING_LITERAL =
  /\b(?:ease|ease-in|ease-out|ease-in-out|linear|step-start|step-end)\b|cubic-bezier\(|steps\(|linear\(/;

/** A custom property one of the reduced switches sets, with the value it gives. */
type SwitchSet = Map<string, string>;

export interface MotionCssAnalysis {
  /** Every property a transition or a keyframe moves, lower case. */
  animated: Set<string>;
  /** Selectors of rules that loop (`infinite`). */
  looping: string[];
  /** The system-setting branch: `:root:not([data-motion])` in a reduced-motion media query, setting a property. */
  hasReducedMedia: boolean;
  /** The `[data-motion="reduced"]` branch, setting a property. */
  hasReducedAttribute: boolean;
  /** `all` as a transition property. */
  transitionsAll: boolean;
  /** Sentences about switches that cannot work: a missing full reset, a value no rule reads, a no-op. */
  switchProblems: string[];
  /** Times and easings written in the stylesheet instead of read from a token. */
  rawTimings: string[];
}

export function analyseMotionCss(source: string): MotionCssAnalysis {
  const css = stripComments(source);
  const analysis: MotionCssAnalysis = {
    animated: new Set(),
    looping: [],
    hasReducedMedia: false,
    hasReducedAttribute: false,
    transitionsAll: false,
    switchProblems: [],
    rawTimings: [],
  };
  const media: SwitchSet = new Map();
  const attribute: SwitchSet = new Map();
  const full: SwitchSet = new Map();
  // A switched property counts as read when a motion declaration reads it, directly or through a custom-property alias that one reads.
  const directReads: RegExpMatchArray[] = [];
  const aliasReads = new Map<string, RegExpMatchArray[]>();
  const propertyVars = new Set<string>();
  const customSet = (body: string): SwitchSet =>
    new Map(
      declarations(body)
        .filter((d) => d.name.startsWith("--"))
        .map((d) => [d.name, d.value.replace(/\s+/g, " ")]),
    );

  walk(parseBlocks(css), (block, ancestors) => {
    const header = block.header;
    const inReducedMedia = ancestors.some((a) =>
      /^@media\b[^{]*prefers-reduced-motion\s*:\s*reduce/.test(a.header),
    );
    if (inReducedMedia && /^:root:not\(\[data-motion\]\)$/.test(header))
      for (const [k, v] of customSet(block.body)) media.set(k, v);
    const isSwitch = (value: RegExp) => !header.startsWith("@") && value.test(header);
    const attributeSwitch = isSwitch(/^\[data-motion=["']?reduced["']?\]$/);
    const fullSwitch = isSwitch(/^\[data-motion=["']?full["']?\]$/);
    if (attributeSwitch) for (const [k, v] of customSet(block.body)) attribute.set(k, v);
    if (fullSwitch) for (const [k, v] of customSet(block.body)) full.set(k, v);
    const inKeyframes = ancestors.some((a) => /^@(?:-\w+-)?keyframes\b/.test(a.header));
    const inSwitch = attributeSwitch || fullSwitch || (inReducedMedia && /^:root:not/.test(header));
    for (const { name, value } of declarations(block.body)) {
      if (!inSwitch && name.startsWith("--"))
        aliasReads.set(name, [...(aliasReads.get(name) ?? []), ...value.matchAll(VAR_CALL)]);
      else if (!inSwitch && MOTION_DECLARATION.test(name))
        directReads.push(...value.matchAll(VAR_CALL));
      if (inKeyframes) {
        if (!name.startsWith("animation") && !name.startsWith("--")) analysis.animated.add(name);
        continue;
      }
      if (name === "transition-property") {
        const parts = topLevelCommas(value).flatMap((part) => {
          const call = /^var\(\s*(--[\w-]+)\s*(?:,([\s\S]*))?\)$/.exec(part);
          if (!call) return [part];
          propertyVars.add(call[1]!);
          return topLevelCommas(call[2] ?? "");
        });
        for (const part of parts) {
          if (part === "all") analysis.transitionsAll = true;
          else if (part !== "none") analysis.animated.add(part.toLowerCase());
        }
      } else if (name === "transition") {
        for (const layer of topLevelCommas(value)) {
          const property = shorthandProperty(layer);
          if (property === "all" || (property === undefined && !/^none\b/.test(layer)))
            analysis.transitionsAll = true;
          else if (property) analysis.animated.add(property.toLowerCase());
        }
      }
      const bare = unwrapVars(value);
      const timed =
        /^(?:transition|animation)-(?:duration|delay)$/.test(name) ||
        name === "transition" ||
        name === "animation" ||
        name.startsWith("--");
      const eased =
        /^(?:transition|animation)-timing-function$/.test(name) ||
        name === "transition" ||
        name === "animation" ||
        name.startsWith("--");
      if ((timed && TIME_LITERAL.test(bare)) || (eased && EASING_LITERAL.test(bare)))
        analysis.rawTimings.push(`${name}: ${value}`);
      if (
        (name === "animation" || name === "animation-iteration-count") &&
        /\binfinite\b/.test(value) &&
        // Each arm of a selector list must name the busy state, or the other arm loops unconditionally.
        topLevelCommas(header).some((arm) => !/\[aria-busy=["']?true["']?\]/.test(arm))
      )
        analysis.looping.push(header);
    }
  });

  const fallbacks = new Map<string, string | undefined>();
  for (const queue = [...directReads]; queue.length > 0;) {
    const m = queue.pop() as RegExpMatchArray;
    if (fallbacks.has(m[1]!)) continue;
    fallbacks.set(m[1]!, m[2]?.replace(/\s+/g, " ").trim());
    queue.push(...(aliasReads.get(m[1]!) ?? []));
  }

  analysis.hasReducedMedia = media.size > 0;
  analysis.hasReducedAttribute = attribute.size > 0;
  for (const [label, set] of [
    ["the system setting", media],
    ['[data-motion="reduced"]', attribute],
  ] as const) {
    for (const [name, value] of set) {
      if (!fallbacks.has(name))
        analysis.switchProblems.push(`${label} sets ${name}, which no rule reads`);
      else if (value === "initial" || value === fallbacks.get(name))
        analysis.switchProblems.push(`${label} sets ${name} to its full-motion value`);
      if (full.get(name) !== "initial")
        analysis.switchProblems.push(
          `[data-motion="full"] must reset ${name} to initial, or a full subtree inside reduced motion stays reduced`,
        );
      if (
        label === "the system setting" ? attribute.get(name) !== value : media.get(name) !== value
      )
        analysis.switchProblems.push(`the two reduced branches differ on ${name}`);
    }
  }
  for (const name of full.keys())
    if (!media.has(name) && !attribute.has(name))
      analysis.switchProblems.push(
        `[data-motion="full"] resets ${name}, which no reduced branch sets`,
      );
  // A property list a switch swaps in is animated too, so the property rule sees it.
  for (const name of propertyVars)
    for (const set of [media, attribute])
      for (const part of topLevelCommas(set.get(name) ?? "")) {
        if (part === "none") continue;
        analysis.animated.add(part.toLowerCase());
        if (part !== "opacity")
          analysis.switchProblems.push(
            `a reduced switch keeps ${part} in the transition list ${name}; reduced motion may only fade`,
          );
      }
  return analysis;
}

export interface MotionCssOptions {
  /** True for the recipes that open or close space and say so in their manifest. */
  mayAnimateLayout: boolean;
}

/** Problems with one recipe stylesheet, as sentences without the file name. */
export function findMotionCssProblems(source: string, options: MotionCssOptions): string[] {
  const analysis = analyseMotionCss(source);
  const problems: string[] = [];
  for (const property of [...analysis.animated].sort()) {
    if (MOTION_PROPERTIES.has(property)) continue;
    if (LAYOUT_PROPERTIES.has(property)) {
      if (!options.mayAnimateLayout)
        problems.push(
          `animates ${property}; only opacity, transform and filter may move (fold-open and list-enter-leave may animate height)`,
        );
    } else if (property.startsWith("var(")) {
      problems.push(`animates a variable property "${property}"; name the property`);
    } else {
      problems.push(`animates ${property}; only opacity, transform and filter may move`);
    }
  }
  if (analysis.transitionsAll) problems.push("transitions all properties; name them");
  for (const header of analysis.looping)
    problems.push(
      `"${header}" loops outside [aria-busy="true"]; a loop may only run while work is pending`,
    );
  for (const raw of analysis.rawTimings)
    problems.push(`writes a time or easing instead of a motion token (${raw})`);
  if (!analysis.hasReducedMedia)
    problems.push(
      "has no system-setting branch: @media (prefers-reduced-motion: reduce) { :root:not([data-motion]) { --custom: value } }",
    );
  if (!analysis.hasReducedAttribute)
    problems.push('has no [data-motion="reduced"] branch that sets a custom property');
  problems.push(...analysis.switchProblems);
  return problems;
}
