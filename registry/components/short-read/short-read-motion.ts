/**
 * Moves the text from one length to another. Places are read before the text changes and again after.
 * A block whose words keep their places among each other travels whole. Where they do not, a layer over
 * the text carries copies of the words while the block's own letters are transparent, so the text is
 * never cut up.
 */
import { tokenMs } from "@merino-ui/core";
import { OWN, gapParts, isInline } from "./short-read-text";

const SPRING = "--merino-spring-layout";

interface Spot {
  x: number;
  y: number;
  h: number;
  opacity: number;
}

export interface Snapshot {
  words: Map<Text, Map<number, Spot>>;
  near: Map<Element, DOMRect>;
  far: Map<Element, DOMRect>;
  gaps: Map<Element, DOMRect>;
  end: DOMRect | undefined;
}

/** A line's worth of words that move together. */
interface Run {
  kind: "kept" | "new" | "gone";
  node: Text;
  from: number;
  to: number;
  starts: number[];
  x: number;
  y: number;
  top: number;
  h: number;
  dx: number;
  dy: number;
  opacity: number;
  el?: HTMLSpanElement;
}

const UNIT =
  'h1, h2, h3, h4, h5, h6, p, li, dt, dd, figure, pre, table, blockquote, img, picture, video, svg, [data-slot="short-read-gap-line"]';

/** The pieces of the text that move on their own, in order. */
function unitsOf(root: Element, found: HTMLElement[] = []): HTMLElement[] {
  for (const el of root.children as HTMLCollectionOf<HTMLElement>) {
    const holdsBlocks = [...el.querySelectorAll("[data-read]")].some((part) => !isInline(part));
    if ((el.matches(UNIT) && !holdsBlocks) || !el.childElementCount) found.push(el);
    else unitsOf(el, found);
  }
  return found;
}

// A list item travels whole: a copy of its words could not carry its marker along.
const hasSentences = (unit: Element): boolean =>
  unit.tagName !== "LI" && [...unit.querySelectorAll("[data-read]")].some(isInline);

function wordsOf(unit: Element): { node: Text; from: number; to: number }[] {
  const words: { node: Text; from: number; to: number }[] = [];
  const walker = unit.ownerDocument.createTreeWalker(unit, 4);
  for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
    // Hidden text still answers with a place, so it is skipped by its attribute.
    if (node.parentElement!.closest(`[data-short-read-off], svg, ${OWN}`)) continue;
    for (const match of node.data.matchAll(/\S+/g))
      words.push({ node, from: match.index, to: match.index + match[0].length });
  }
  return words;
}

const shift = (dx: number, dy: number) => `translate(${dx}px, ${dy}px)`;

export class TextTravel {
  private runs: Run[] = [];
  private playing = new Set<Animation>();
  private turn = 0;

  constructor(
    private readonly text: HTMLElement,
    private readonly layer: HTMLElement,
    private readonly end: HTMLElement,
  ) {}

  /** Where everything near the screen stands now, mid-move included. */
  read(): Snapshot {
    const view = this.text.ownerDocument.defaultView!;
    const reach = view.innerHeight / 2;
    const near = new Map<Element, DOMRect>();
    const far = new Map<Element, DOMRect>();
    const moving = new Map<Text, Map<number, Spot>>();
    const origin = this.layer.getBoundingClientRect();
    for (const run of this.runs) {
      if (run.kind === "gone" || !run.el) continue;
      const rect = run.el.getBoundingClientRect();
      const dx = rect.left - origin.left - run.x;
      const dy = rect.top - origin.top - run.y;
      const opacity = Number(view.getComputedStyle(run.el).opacity);
      let byStart = moving.get(run.node);
      if (!byStart) moving.set(run.node, (byStart = new Map<number, Spot>()));
      for (const start of run.starts) byStart.set(start, { x: dx, y: dy, h: 0, opacity });
    }
    const words = new Map<Text, Map<number, Spot>>();
    const range = this.text.ownerDocument.createRange();
    for (const unit of unitsOf(this.text)) {
      const rect = unit.getBoundingClientRect();
      if (unit.closest("[data-short-read-off]")) continue;
      if (!(rect.height > 0 && rect.bottom > -reach && rect.top < view.innerHeight + reach)) {
        far.set(unit, rect);
        continue;
      }
      near.set(unit, rect);
      if (!hasSentences(unit) || typeof range.getBoundingClientRect !== "function") continue;
      for (const { node, from, to } of wordsOf(unit)) {
        range.setStart(node, from);
        range.setEnd(node, to);
        const word = range.getBoundingClientRect();
        if (!word.width) continue;
        const off = moving.get(node)?.get(from);
        let byStart = words.get(node);
        if (!byStart) words.set(node, (byStart = new Map<number, Spot>()));
        byStart.set(from, {
          x: word.left + (off?.x ?? 0),
          y: word.top + (off?.y ?? 0),
          h: word.height,
          opacity: off?.opacity ?? 1,
        });
      }
    }
    return { words, near, far, gaps: this.gaps(), end: this.end.getBoundingClientRect() };
  }

  private gaps(): Map<Element, DOMRect> {
    const gaps = new Map<Element, DOMRect>();
    for (const button of this.text.querySelectorAll('[data-slot="short-read-gap"]')) {
      const rect = button.getBoundingClientRect();
      if (rect.width) for (const part of gapParts.get(button) ?? []) gaps.set(part, rect);
    }
    return gaps;
  }

  stop(): void {
    this.turn += 1;
    this.runs = [];
    this.playing.forEach((animation) => animation.cancel());
    this.playing.clear();
    this.layer.textContent = "";
    this.text
      .querySelectorAll("[data-short-read-moving]")
      .forEach((el) => el.removeAttribute("data-short-read-moving"));
  }

  private move(el: Element, frames: Keyframe[], options: KeyframeAnimationOptions): void {
    if (typeof el.animate === "function") this.playing.add(el.animate(frames, options));
  }

  /** With less motion nothing travels: what is on screen fades in. */
  fade(): void {
    const duration = tokenMs(this.text, "--merino-dur-fast");
    for (const button of this.text.querySelectorAll('[data-slot="short-read-gap"]'))
      this.move(button, [{ opacity: 0 }, {}], { duration });
    const view = this.text.ownerDocument.defaultView!;
    for (const unit of unitsOf(this.text)) {
      const rect = unit.getBoundingClientRect();
      if (rect.height > 0 && rect.bottom > 0 && rect.top < view.innerHeight)
        this.move(unit, [{ opacity: 0.35 }, {}], { duration });
    }
  }

  /** Call `read` before the text changes, `stop`, change it, then this. */
  play(was: Snapshot): void {
    const turn = this.turn;
    const view = this.text.ownerDocument.defaultView!;
    const now = this.read();
    const origin = this.layer.getBoundingClientRect();
    const styles = view.getComputedStyle(this.text);
    const spring = styles.getPropertyValue(SPRING);
    const [, time = "0", unit = "ms", easing = "linear"] =
      /^\s*([\d.]+)(m?s)\s+(.+?)\s*$/.exec(spring) ?? [];
    const glide = Number(time) * (unit === "s" ? 1000 : 1);
    const fast = tokenMs(this.text, "--merino-dur-fast");
    const eased = (name: string) =>
      view.getComputedStyle(this.text).getPropertyValue(name).trim() || "linear";
    const appear = {
      delay: tokenMs(this.text, "--merino-enter-fade"),
      duration: tokenMs(this.text, "--merino-dur-base"),
      easing: eased("--merino-ease-enter"),
      fill: "backwards",
    } as const;
    // What leaves fades before the rest closes over its place.
    const leaving =
      [...was.near.keys()].some((block) => !now.near.has(block) && !now.far.has(block)) ||
      [...was.words].some(([node, byStart]) =>
        [...byStart.keys()].some((start) => !now.words.get(node)?.has(start)),
      );
    const travel = { duration: glide, delay: leaving ? fast * 0.4 : 0, easing, fill: "backwards" };
    const slide = (el: Element, from: DOMRect, to: DOMRect) => {
      if (from.left === to.left && from.top === to.top) return;
      this.move(
        el,
        [{ transform: shift(from.left - to.left, from.top - to.top) }, {}],
        travel as KeyframeAnimationOptions,
      );
    };
    const whole = new Set<Element>();
    const copies = this.text.ownerDocument.createDocumentFragment();
    const fading: Element[] = [];

    if (was.end && now.end) slide(this.end, was.end, now.end);

    const units = new Set<Element>([...unitsOf(this.text), ...was.near.keys()]);
    for (const block of units) {
      const from = was.near.get(block);
      const to = now.near.get(block);
      if (!from && !to) continue;
      // A block that comes from off screen travels whole, from where it was.
      const offscreen = was.far.get(block);
      if (!from && to && offscreen) {
        whole.add(block);
        slide(block, offscreen, to);
        continue;
      }
      if (from && !to && now.far.has(block)) continue;
      if (!hasSentences(block) || !block.isConnected || !(from || to)) {
        if (from && to) {
          whole.add(block);
          slide(block, from, to);
        } else if (to) this.move(block, [{ opacity: 0 }, {}], appear);
        else if (from) {
          const copy = block.cloneNode(true) as HTMLElement;
          for (const el of [copy, ...copy.querySelectorAll("*")]) {
            el.removeAttribute("id");
            el.removeAttribute("hidden");
            el.removeAttribute("data-short-read-off");
          }
          if (block.tagName === "LI") copy.style.listStyle = "none";
          Object.assign(copy.style, {
            position: "absolute",
            margin: "0",
            left: `${from.left - origin.left}px`,
            top: `${from.top - origin.top}px`,
            width: `${from.width}px`,
          });
          copies.append(copy);
          fading.push(copy);
        }
        continue;
      }
      this.carry(block, was, now, origin, whole, travel as KeyframeAnimationOptions);
    }

    const fonts = new Map<Element, CSSStyleDeclaration>();
    for (const run of this.runs) {
      const parent = run.node.parentElement!;
      let style = fonts.get(parent);
      if (!style) fonts.set(parent, (style = view.getComputedStyle(parent)));
      const el = this.text.ownerDocument.createElement("span");
      el.textContent = run.node.data.slice(run.from, run.to);
      el.dir = style.direction;
      Object.assign(el.style, {
        position: "absolute",
        whiteSpace: "pre",
        left: `${run.x}px`,
        top: `${run.y}px`,
        fontFamily: style.fontFamily,
        fontSize: style.fontSize,
        fontWeight: style.fontWeight,
        fontStyle: style.fontStyle,
        letterSpacing: style.letterSpacing,
        textTransform: style.textTransform,
        textDecorationLine: style.textDecorationLine,
        lineHeight: `${run.h}px`,
        color: style.color,
      });
      run.el = el;
      copies.append(el);
    }
    this.layer.append(copies);

    const out = {
      duration: fast * 0.8,
      easing: eased("--merino-ease-exit"),
      fill: "both",
    } as const;
    for (const copy of fading) this.move(copy, [{ opacity: 1 }, { opacity: 0 }], out);
    for (const run of this.runs) {
      const el = run.el!;
      if (run.kind === "gone") this.move(el, [{ opacity: 1 }, { opacity: 0 }], out);
      else if (run.kind === "new")
        this.move(
          el,
          [
            { opacity: 0, transform: "translateY(var(--merino-enter-y))" },
            { opacity: 1, transform: "translateY(0)" },
          ],
          appear,
        );
      else if (run.dx || run.dy || run.opacity < 1)
        this.move(
          el,
          [{ transform: shift(run.dx, run.dy), opacity: run.opacity }, { opacity: 1 }],
          travel as KeyframeAnimationOptions,
        );
    }

    for (const button of this.text.querySelectorAll('[data-slot="short-read-gap"]')) {
      const held = gapParts.get(button) ?? [];
      const to = held[0] && now.gaps.get(held[0]);
      if (!to) continue;
      const from = held.map((part) => was.gaps.get(part)).find(Boolean);
      const block = button.closest("p, li, h1, h2, h3, h4, h5, h6");
      if (from && block && whole.has(block)) continue;
      if (from) slide(button, from, to);
      else this.move(button, [{ opacity: 0, scale: "0.6" }, {}], { ...appear, delay: fast });
    }

    void Promise.allSettled([...this.playing].map((animation) => animation.finished)).then(() => {
      if (turn === this.turn) this.stop();
    });
  }

  private carry(
    block: Element,
    was: Snapshot,
    now: Snapshot,
    origin: DOMRect,
    whole: Set<Element>,
    travel: KeyframeAnimationOptions,
  ): void {
    const found: { node: Text; from: number; to: number; a?: Spot; b?: Spot }[] = [];
    const seen = new Set<string>();
    const ids = new Map<Text, number>();
    const add = (node: Text, from: number, to: number) => {
      if (!ids.has(node)) ids.set(node, ids.size);
      const key = `${ids.get(node)}:${from}`;
      if (seen.has(key)) return;
      seen.add(key);
      const a = was.words.get(node)?.get(from);
      const b = now.words.get(node)?.get(from);
      if (a || b) found.push({ node, from, to, ...(a ? { a } : {}), ...(b ? { b } : {}) });
    };
    for (const word of wordsOf(block)) add(word.node, word.from, word.to);
    // Words that left are in hidden text now, so they come from the reading made before.
    for (const [node, byStart] of was.words) {
      if (!block.contains(node)) continue;
      for (const from of byStart.keys()) {
        const rest = /^\S+/.exec(node.data.slice(from));
        if (rest) add(node, from, from + rest[0].length);
      }
    }
    const first = found[0];
    if (!first) return;
    const together = found.every(
      ({ a, b }) =>
        a &&
        b &&
        a.opacity === 1 &&
        Math.abs(a.x - b.x - (first.a!.x - first.b!.x)) < 0.5 &&
        Math.abs(a.y - b.y - (first.a!.y - first.b!.y)) < 0.5,
    );
    if (together) {
      whole.add(block);
      const dx = first.a!.x - first.b!.x;
      const dy = first.a!.y - first.b!.y;
      if (Math.abs(dx) + Math.abs(dy) > 0.5)
        this.move(block, [{ transform: shift(dx, dy) }, {}], travel);
      return;
    }
    block.setAttribute("data-short-read-moving", "");
    let run: Run | undefined;
    for (const { node, from, to, a, b } of found) {
      const spot = (b ?? a)!;
      const kind = a && b ? "kept" : b ? "new" : "gone";
      const dx = a && b ? a.x - b.x : 0;
      const dy = a && b ? a.y - b.y : 0;
      if (
        run &&
        run.kind === kind &&
        run.node === node &&
        Math.abs(run.top - spot.y) < 2 &&
        Math.abs(run.dx - dx) < 0.5 &&
        Math.abs(run.dy - dy) < 0.5
      ) {
        run.to = to;
        run.starts.push(from);
        run.x = Math.min(run.x, spot.x - origin.left);
      } else {
        run = {
          kind,
          node,
          from,
          to,
          starts: [from],
          x: spot.x - origin.left,
          y: spot.y - origin.top,
          top: spot.y,
          h: spot.h,
          dx,
          dy,
          opacity: a?.opacity ?? 0,
        };
        this.runs.push(run);
      }
    }
  }
}
