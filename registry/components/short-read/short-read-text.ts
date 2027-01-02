/**
 * Finds the parts of the text and hides or shows them. The text belongs to the caller, often to React
 * or a CMS, so it is never cut up: parts get attributes, and the only nodes added are the gap buttons.
 */
import { PICTURE_SECONDS, countWords, speedFor, type ReadPart } from "./short-read-model";

export type PartKind =
  "sentences" | "listItems" | "paragraphs" | "pictures" | "codeBlocks" | "tables" | "quotes";

export interface TextPart extends ReadPart {
  el: HTMLElement;
  kind: PartKind;
  words: number;
}

export interface TextScan {
  parts: TextPart[];
  headings: HTMLElement[];
  /** Elements around parts that may be hidden with them, each with the parts inside it. */
  containers: Map<HTMLElement, TextPart[]>;
  /** Text that belongs to no part and so always shows. */
  loose: string | null;
}

const HEADING = /^H[1-6]$/;
// Elements that are read as one piece when nothing inside them is marked.
const WHOLE = "p, li, dt, dd, figure, picture, img, svg, video, canvas, pre, table, blockquote";
const PICTURE = "img, picture, svg, video, canvas";
const INLINE =
  /^(A|ABBR|B|BDI|BDO|CITE|CODE|DATA|DEL|DFN|EM|I|INS|KBD|LABEL|MARK|Q|S|SAMP|SMALL|SPAN|STRONG|SUB|SUP|TIME|U|VAR)$/;
const LETTER = /[\p{L}\p{N}]/u;
// Hidden from a screen reader by the caller, not by a time that leaves it out, so it takes no reading time.
const SILENT = '[aria-hidden="true"]:not([data-short-read-silent])';
/** The gap buttons and their lines, which are no part of the text. */
export const OWN = "[data-short-read-own]";

/** 1, 2 or 3 for a marked element; undefined otherwise. */
function markOf(el: Element): number | undefined {
  const mark = el.getAttribute("data-read")?.trim();
  return mark === "1" || mark === "2" || mark === "3" ? Number(mark) : undefined;
}

export const isInline = (el: Element): boolean =>
  INLINE.test(el.tagName) || (el.tagName === "IMG" && el.parentElement?.tagName === "P");

function kindOf(el: HTMLElement): PartKind {
  if (el.matches("li, dt, dd")) return "listItems";
  if (el.matches("pre") || (el.matches("figure") && el.querySelector("pre"))) return "codeBlocks";
  if (el.matches(`figure, ${PICTURE}`)) return "pictures";
  if (el.matches("table, tr")) return "tables";
  if (el.matches("blockquote")) return "quotes";
  return isInline(el) ? "sentences" : "paragraphs";
}

function textNodes(root: Node): Text[] {
  const walker = root.ownerDocument!.createTreeWalker(root, 4);
  const nodes: Text[] = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) nodes.push(node as Text);
  return nodes;
}

function measure(el: HTMLElement, locale: string, wordsPerMinute: number | undefined) {
  let prose = "";
  let code = "";
  for (const node of textNodes(el)) {
    const parent = node.parentElement!;
    if (parent.closest(`svg, ${SILENT}, ${OWN}`)) continue;
    // A block's text runs into its neighbour's when the markup has no space between them.
    const text = isInline(parent) ? node.data : ` ${node.data} `;
    if (parent.closest("pre, code")) code += text;
    else prose += text;
  }
  // Words in code are read more slowly, so each counts twice.
  const words = countWords(prose, locale) + 2 * countWords(code, locale);
  const pictures = [el, ...el.querySelectorAll<HTMLElement>(PICTURE)].filter(
    (found) =>
      found.matches(PICTURE) &&
      !found.closest(SILENT) &&
      !found.parentElement?.closest("picture, svg"),
  ).length;
  const given = Number.parseFloat(el.getAttribute("data-read-seconds") ?? "");
  const seconds = Number.isFinite(given)
    ? given
    : (words * 60) / (wordsPerMinute || speedFor(locale)) + pictures * PICTURE_SECONDS;
  return { words, seconds };
}

export function scanText(
  root: HTMLElement,
  locale: string,
  wordsPerMinute: number | undefined,
): TextScan {
  const parts: TextPart[] = [];
  const headings: HTMLElement[] = [];
  const walk = (parent: Element): void => {
    for (const el of parent.children as HTMLCollectionOf<HTMLElement>) {
      // What the caller hid stays the caller's.
      if (el.matches(OWN) || (el.hidden && !el.hasAttribute("data-short-read-off"))) continue;
      if (HEADING.test(el.tagName)) {
        headings.push(el);
        continue;
      }
      const mark = markOf(el);
      if (mark !== undefined || (el.matches(WHOLE) && !el.querySelector("[data-read]"))) {
        parts.push({
          el,
          kind: kindOf(el),
          level: mark ?? 4,
          section: headings.length,
          ...measure(el, locale, wordsPerMinute),
        });
      } else walk(el);
    }
  };
  walk(root);

  const inPart = new Set<Element>(parts.map((part) => part.el));
  const kept = new Set<Element>();
  const keep = (el: Element | null) => {
    for (; el && el !== root; el = el.parentElement) kept.add(el);
  };
  headings.forEach(keep);
  let loose: string | null = null;
  for (const node of textNodes(root)) {
    if (!LETTER.test(node.data)) continue;
    let el = node.parentElement;
    if (el?.closest(`${OWN}, script, style`)) continue;
    while (el && el !== root && !inPart.has(el) && !HEADING.test(el.tagName)) el = el.parentElement;
    if (el !== root) continue;
    loose ??= node.data.trim();
    keep(node.parentElement);
  }

  const containers = new Map<HTMLElement, TextPart[]>();
  for (const part of parts) {
    for (let el = part.el.parentElement; el && el !== root; el = el.parentElement) {
      if (kept.has(el)) continue;
      const inside = containers.get(el);
      if (inside) inside.push(part);
      else containers.set(el, [part]);
    }
  }
  return { parts, headings, containers, loose };
}

// content-visibility, which keeps hidden text findable, does nothing to these.
const UNFINDABLE = `${PICTURE}, tr, iframe, input, hr`;

function setHidden(el: HTMLElement, hidden: boolean): void {
  if (!hidden) {
    if (!el.hasAttribute("data-short-read-off")) return;
    el.removeAttribute("data-short-read-off");
    el.removeAttribute("hidden");
    if (!el.hasAttribute("data-short-read-silent")) return;
    el.removeAttribute("data-short-read-silent");
    el.removeAttribute("aria-hidden");
    return;
  }
  const findable = "onbeforematch" in el.ownerDocument && !el.matches(UNFINDABLE);
  el.setAttribute("data-short-read-off", "");
  el.setAttribute("hidden", findable ? "until-found" : "");
  // A findable part keeps its box, which a screen reader would read out as an empty item.
  if (el.hasAttribute("aria-hidden")) return;
  el.setAttribute("aria-hidden", "true");
  el.setAttribute("data-short-read-silent", "");
}

/**
 * A list item hidden with plain `hidden` drops out of the count, so every item of its list gets its own
 * number first.
 */
function keepNumbers(list: HTMLOListElement): void {
  const items = [...list.children].filter(
    (child): child is HTMLLIElement => child.tagName === "LI",
  );
  const down = list.reversed;
  let next = list.hasAttribute("start") ? list.start : down ? items.length : 1;
  for (const item of items) {
    if (item.hasAttribute("value") && !item.hasAttribute("data-short-read-value"))
      next = item.value;
    else {
      item.value = next;
      item.setAttribute("data-short-read-value", "");
    }
    next += down ? -1 : 1;
  }
}

// The dots are a 20 px pill; the pseudo-element gives it a 44 px area for a finger.
const gapClass =
  "relative mx-1 inline-flex h-5 cursor-pointer items-center justify-center gap-[3px] rounded-full border border-(--merino-control-edge) bg-fill px-[7px] align-middle font-ui text-ui-xs leading-none font-normal text-fg-muted -my-0.5 [-webkit-text-fill-color:currentColor] hover:bg-surface-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring after:absolute after:-inset-[13px] print:hidden";

/** The parts each gap button stands for. */
export const gapParts = new WeakMap<Element, HTMLElement[]>();

function gapButton(doc: Document, parts: TextPart[], name: string): HTMLButtonElement {
  const button = doc.createElement("button");
  button.type = "button";
  button.className = gapClass;
  button.setAttribute("data-slot", "short-read-gap");
  button.setAttribute("data-short-read-own", "");
  button.setAttribute("aria-label", name);
  for (let i = 0; i < Math.min(parts.length, 5); i += 1) {
    const dot = doc.createElement("span");
    dot.setAttribute("aria-hidden", "true");
    dot.className = "size-1 rounded-full bg-fg/70 forced-colors:bg-[CanvasText]";
    button.append(dot);
  }
  if (parts.length > 5) button.append(` ${parts.length}`);
  gapParts.set(
    button,
    parts.map((part) => part.el),
  );
  return button;
}

function gapLine(button: HTMLButtonElement): HTMLDivElement {
  const line = button.ownerDocument.createElement("div");
  line.className = "-mt-1 mb-3 leading-5 print:hidden";
  line.setAttribute("data-slot", "short-read-gap-line");
  line.setAttribute("data-short-read-own", "");
  line.append(button);
  return line;
}

/**
 * Puts one mark where a run of parts is left out: after the part that shows before it, else before the
 * one after it, else beside its heading.
 */
function placeGap(
  root: HTMLElement,
  scan: TextScan,
  button: HTMLButtonElement,
  section: number,
  before: TextPart | undefined,
  after: TextPart | undefined,
): void {
  const anchor = before ?? after;
  if (anchor) {
    const { el } = anchor;
    const holder = el.matches("tr") ? (before ? el.lastElementChild : el.firstElementChild) : el;
    if (holder?.matches("li, dt, dd, td, th")) {
      if (before) holder.append(button);
      else holder.prepend(button);
      return;
    }
    const node = isInline(el) ? button : gapLine(button);
    if (before) el.after(node);
    else el.before(node);
    return;
  }
  const heading = scan.headings[section - 1];
  if (heading) heading.append(button);
  else root.prepend(gapLine(button));
}

const takeOut = (button: Element) =>
  (button.closest('[data-slot="short-read-gap-line"]') ?? button).remove();

export function showParts(
  root: HTMLElement,
  scan: TextScan,
  shown: ReadonlySet<TextPart>,
  gapName: (count: number) => string,
): void {
  const { parts } = scan;
  for (const part of parts) {
    const hide = !shown.has(part);
    if (
      hide &&
      part.el.tagName === "LI" &&
      part.el.parentElement?.tagName === "OL" &&
      !("onbeforematch" in root.ownerDocument)
    )
      keepNumbers(part.el.parentElement as HTMLOListElement);
    setHidden(part.el, hide);
  }
  for (const [el, inside] of scan.containers)
    setHidden(
      el,
      inside.every((part) => !shown.has(part)),
    );
  scan.headings.forEach((heading, index) => {
    const inside = parts.filter((part) => part.section === index + 1);
    heading.toggleAttribute(
      "data-short-read-away",
      inside.length > 0 && !inside.some((part) => shown.has(part)),
    );
  });

  // Runs of parts left out next to each other, within one section.
  const runs: number[][] = [];
  let run: number[] | undefined;
  parts.forEach((part, index) => {
    if (shown.has(part)) run = undefined;
    else if (run && parts[run[0]!]!.section === part.section) run.push(index);
    else runs.push((run = [index]));
  });
  const wanted = new Map(runs.map((indexes) => [parts[indexes[0]!]!.el, indexes]));
  // A gap that stays keeps its button, so a step only touches what it changes.
  for (const button of root.querySelectorAll('[data-slot="short-read-gap"]')) {
    const held = gapParts.get(button);
    const indexes = held && wanted.get(held[0]!);
    if (indexes && indexes.length === held.length) wanted.delete(held[0]!);
    else takeOut(button);
  }
  for (const indexes of wanted.values()) {
    const run = indexes.map((index) => parts[index]!);
    const { section } = run[0]!;
    const near = (index: number) => (parts[index]?.section === section ? parts[index] : undefined);
    const button = gapButton(root.ownerDocument, run, gapName(run.length));
    placeGap(
      root,
      scan,
      button,
      section,
      near(indexes[0]! - 1),
      near(indexes[indexes.length - 1]! + 1),
    );
  }
}

/** Gives the text back as it was. */
export function restoreText(root: HTMLElement): void {
  root.querySelectorAll('[data-slot="short-read-gap"]').forEach(takeOut);
  root.querySelectorAll<HTMLElement>("[data-short-read-off]").forEach((el) => setHidden(el, false));
  root
    .querySelectorAll("[data-short-read-away]")
    .forEach((el) => el.removeAttribute("data-short-read-away"));
  root.querySelectorAll("[data-short-read-value]").forEach((el) => {
    el.removeAttribute("value");
    el.removeAttribute("data-short-read-value");
  });
}
