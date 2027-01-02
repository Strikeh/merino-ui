/*
 * The typing part of Code editor: the coloured copy that lies under the textarea, the edits the keys
 * make, and the places to fill in. None of it is React, so a key press touches only what it changes.
 */
import { codeClass, readLine, type CodeLanguage, type CodeToken } from "./code-reader";

/** Above this the colours stop: reading a whole file again would hold up the next key. */
export const MAX_COLOURED_LINES = 5000;

/** A stretch of the code, from one character offset to another. */
export type Range = [from: number, to: number];

/** A stretch of one line drawn differently, such as a place to fill in. */
export type Mark = [from: number, to: number, className: string];

const escape = (text: string) =>
  text.replace(/[&<>]/g, (c) => (c === "&" ? "&amp;" : c === "<" ? "&lt;" : "&gt;"));

function lineHtml(tokens: CodeToken[], marks: Mark[] = []): string {
  let out = "";
  let column = 0;
  let next = 0;
  let open = false;
  // A mark with nothing in it takes no width, so the two layers stay together; its shadow still shows.
  const empty = () => {
    let mark = marks[next];
    while (!open && mark && mark[0] === column && mark[1] === column) {
      out += `<span class="${mark[2]}"></span>`;
      mark = marks[++next];
    }
  };
  for (const [kind, text] of tokens) {
    let taken = 0;
    while (taken < text.length) {
      empty();
      const mark = marks[next];
      if (!open && mark && mark[0] === column) {
        out += `<span class="${mark[2]}">`;
        open = true;
      }
      const stop = mark ? (open ? mark[1] : mark[0]) : Infinity;
      const length = Math.min(text.length - taken, stop - column);
      const piece = escape(text.slice(taken, taken + length));
      out += kind ? `<i class="not-italic ${codeClass[kind]}">${piece}</i>` : piece;
      taken += length;
      column += length;
      if (open && mark && column === mark[1]) {
        out += "</span>";
        open = false;
        next += 1;
      }
    }
  }
  empty();
  // A div with nothing in it has no baseline, and its line number would sit off its line.
  return out || "<br>";
}

const coloured = (lines: string[], language: CodeLanguage): CodeLanguage =>
  lines.length > MAX_COLOURED_LINES ? "text" : language;

/** The whole copy as markup, for the server and the first draw. */
export function codeHtml(code: string, language: CodeLanguage): string {
  const lines = code.split("\n");
  const id = coloured(lines, language);
  let state = "";
  return lines
    .map((line) => {
      const [tokens, next] = readLine(line, state, id);
      state = next;
      return `<div>${lineHtml(tokens)}</div>`;
    })
    .join("");
}

/** One div per line under the textarea. Only lines that changed are read and drawn again. */
export class Layer {
  lines: string[] = [];
  private ends: string[] = [];
  private language: CodeLanguage | undefined;
  private marks = new Map<number, Mark[]>();
  private flagged: Partial<Record<"now" | "error", Element>> = {};

  constructor(private readonly root: HTMLElement) {}

  private read(index: number): [string, string] {
    const state = index ? this.ends[index - 1]! : "";
    const [tokens, end] = readLine(this.lines[index]!, state, this.language!);
    return [lineHtml(tokens, this.marks.get(index)), end];
  }

  private paint(index: number): void {
    const [html, end] = this.read(index);
    this.root.children[index]!.innerHTML = html;
    this.ends[index] = end;
  }

  draw(code: string, language: CodeLanguage): void {
    const lines = code.split("\n");
    const id = coloured(lines, language);
    const before = this.lines;
    const oldEnds = this.ends;
    const all = id !== this.language || !before.length;
    this.lines = lines;
    this.language = id;
    if (all) {
      this.marks = new Map();
      this.ends = [];
      let html = "";
      for (let i = 0; i < lines.length; i += 1) {
        const [line, end] = this.read(i);
        html += `<div>${line}</div>`;
        this.ends[i] = end;
      }
      this.root.innerHTML = html;
      return;
    }
    const shortest = Math.min(lines.length, before.length);
    let head = 0;
    let tail = 0;
    while (head < shortest && lines[head] === before[head]) head += 1;
    while (
      tail < shortest - head &&
      lines[lines.length - 1 - tail] === before[before.length - 1 - tail]
    )
      tail += 1;
    const gone = before.length - head - tail;
    const added = lines.length - head - tail;
    if (!gone && !added) return;
    // The state the first untouched line below was read in, to see whether it still is.
    let was = before.length - tail > 0 ? oldEnds[before.length - tail - 1]! : "";
    // Marks name lines by number; the caller sets them again for the new text.
    this.marks = new Map([...this.marks].filter(([index]) => index < head));
    for (let i = gone; i < added; i += 1)
      this.root.insertBefore(
        this.root.ownerDocument.createElement("div"),
        this.root.children[head + gone] ?? null,
      );
    for (let i = added; i < gone; i += 1) this.root.children[head + added]!.remove();
    this.ends = [...oldEnds.slice(0, head), ...Array<string>(added), ...oldEnds.slice(head + gone)];
    for (let i = head; i < head + added; i += 1) this.paint(i);
    // A comment opened above changes the lines below, until a line starts as it did before.
    for (let i = head + added; i < lines.length && (i ? this.ends[i - 1] : "") !== was; i += 1) {
      was = this.ends[i]!;
      this.paint(i);
    }
  }

  /** Draws these marks and takes away the ones no longer named. */
  mark(marks: Map<number, Mark[]>): void {
    const touched = new Set([...this.marks.keys(), ...marks.keys()]);
    this.marks = marks;
    for (const index of touched) if (index < this.lines.length) this.paint(index);
  }

  /** Flags one line, such as the one the caret is in, or none. */
  flag(name: "now" | "error", index: number): void {
    const line = this.root.children[index];
    this.flagged[name]?.removeAttribute(`data-${name}`);
    line?.setAttribute(`data-${name}`, "");
    this.flagged[name] = line;
  }
}

/** The line that holds the character at `offset`, counted from 0. */
export function lineAt(code: string, offset: number): number {
  let line = 0;
  for (let i = code.indexOf("\n"); i >= 0 && i < offset; i = code.indexOf("\n", i + 1)) line += 1;
  return line;
}

/** An edit a key makes: what to type over which stretch, and what stays selected. */
export interface Edit {
  from: number;
  to: number;
  text: string;
  select?: Range;
}

/** Types over a range the way a person would, so the browser's own undo keeps working. */
export function type(area: HTMLTextAreaElement, { from, to, text, select }: Edit): void {
  if (text || from !== to) {
    area.setSelectionRange(from, to);
    const doc = area.ownerDocument;
    // Only a focused field takes the command, and only the command joins the undo history.
    const typed =
      doc.activeElement === area &&
      typeof doc.execCommand === "function" &&
      doc.execCommand(text ? "insertText" : "delete", false, text);
    if (!typed) {
      area.setRangeText(text, from, to, "end");
      area.dispatchEvent(new Event("input", { bubbles: true }));
    }
  }
  if (select) area.setSelectionRange(...select);
}

/** The lines a selection touches, from the start of the first to the end of the last. */
function block(code: string, start: number, end: number): Range {
  const from = code.lastIndexOf("\n", start - 1) + 1;
  // A selection that ends at the start of a line does not take that line with it.
  const found = code.indexOf("\n", end > start && code[end - 1] === "\n" ? end - 1 : end);
  return [start ? from : 0, found < 0 ? code.length : found];
}

/** Changes the start of every selected line and keeps the same code selected. */
function lineStarts(
  code: string,
  start: number,
  end: number,
  change: (line: string) => string,
): Edit | null {
  const [from, to] = block(code, start, end);
  const lines = code.slice(from, to).split("\n");
  const next = lines.map(change);
  const text = next.join("\n");
  if (text === code.slice(from, to)) return null;
  const first = next[0]!.length - lines[0]!.length;
  const moved = Math.max(from, start + first);
  return {
    from,
    to,
    text,
    select: [moved, Math.max(moved, end + text.length - (to - from))],
  };
}

export function indent(
  code: string,
  start: number,
  end: number,
  size: number,
  out: boolean,
): Edit | null {
  if (start === end && !out) {
    const column = start - (code.lastIndexOf("\n", start - 1) + 1);
    return { from: start, to: end, text: " ".repeat(size - (column % size)) };
  }
  return lineStarts(code, start, end, (line) =>
    out ? line.replace(new RegExp(`^(?:\\t| {1,${size}})`), "") : line && " ".repeat(size) + line,
  );
}

export function toggleComment(
  code: string,
  start: number,
  end: number,
  marker: string,
): Edit | null {
  const [from, to] = block(code, start, end);
  const commented = code
    .slice(from, to)
    .split("\n")
    .every((line) => !line.trim() || line.trim().startsWith(marker));
  return lineStarts(code, start, end, (line) => {
    if (!line.trim()) return line;
    if (!commented) return line.replace(/^\s*/, (space) => `${space}${marker} `);
    const at = line.indexOf(marker);
    return (
      line.slice(0, at) +
      line.slice(at + marker.length + (line[at + marker.length] === " " ? 1 : 0))
    );
  });
}

/** Enter keeps the indent, adds a level after an open bracket, and parts a pair of brackets. */
export function newLine(code: string, start: number, end: number, size: number): Edit {
  const line = code.slice(code.lastIndexOf("\n", start - 1) + 1, start);
  const space = /^[ \t]*/.exec(line)![0];
  const open = /[{[(]\s*$/.test(line);
  const inside = `\n${space}${open ? " ".repeat(size) : ""}`;
  const parted = open && /^[ \t]*[}\])]/.test(code.slice(end));
  const caret = start + inside.length;
  return {
    from: start,
    to: end,
    text: parted ? `${inside}\n${space}` : inside,
    select: [caret, caret],
  };
}

/**
 * In the indent of a line: Backspace takes a whole level and a closing bracket steps back one.
 * Null where the browser's own key is right.
 */
export function stepBack(
  code: string,
  start: number,
  end: number,
  size: number,
  key: string,
): Edit | null {
  const space = code.slice(code.lastIndexOf("\n", start - 1) + 1, start);
  if (start !== end || !space || /[^ ]/.test(space)) return null;
  if (key === "Backspace") {
    const width = space.length % size || size;
    return width > 1 ? { from: start - width, to: start, text: "" } : null;
  }
  if (!/^[}\])]$/.test(key)) return null;
  return { from: start - Math.min(size, space.length), to: start, text: key };
}

/** A value the reader has to put in, such as their own key. `text` is what stands there until then. */
export interface CodePlace {
  name: string;
  text: string;
}

/** A place and every stretch of the code that holds its value. */
export interface Spot {
  name: string;
  empty: string;
  at: Range[];
}

export function findPlaces(code: string, places: readonly CodePlace[]): Spot[] {
  const taken: Range[] = [];
  return places.flatMap(({ name, text }) => {
    const at: Range[] = [];
    for (let i = text ? code.indexOf(text) : -1; i >= 0; i = code.indexOf(text, i + text.length)) {
      const range: Range = [i, i + text.length];
      if (taken.some(([from, to]) => range[0] < to && range[1] > from)) continue;
      at.push(range);
      taken.push(range);
    }
    return at.length ? [{ name, empty: text, at }] : [];
  });
}

/**
 * The one stretch that differs: from, and where it ends before and after. Among repeated characters
 * several stretches fit, so the caret, which stands where an edit ends, decides.
 */
export function changedRange(
  before: string,
  after: string,
  caret: number,
): [from: number, before: number, after: number] {
  let tail = after.length - caret;
  const most = Math.min(before.length, after.length);
  if (tail > before.length || before.slice(before.length - tail) !== after.slice(caret)) {
    tail = 0;
    while (tail < most && before[before.length - 1 - tail] === after[after.length - 1 - tail])
      tail += 1;
  }
  let from = 0;
  while (from < most - tail && before[from] === after[from]) from += 1;
  return [from, before.length - tail, after.length - tail];
}

/**
 * Moves the places along with an edit. The one being typed in stretches with what is typed; one an
 * edit cuts across is dropped, since nobody can say what of it is left.
 */
export function movePlaces(
  spots: readonly Spot[],
  [from, before, after]: [number, number, number],
  active: Range | null,
): Spot[] {
  const grown = after - before;
  return spots.map((spot) => ({
    ...spot,
    at: spot.at.flatMap((range): Range[] => {
      const [start, end] = range;
      const inside = from >= start && before <= end;
      if (inside && range === active) return [[start, end + grown]];
      if (before <= start) return [[start + grown, end + grown]];
      if (from >= end) return [range];
      return inside ? [[start, end + grown]] : [];
    }),
  }));
}

export const isFilled = (code: string, spot: Spot) =>
  spot.at.length > 0 &&
  spot.at.every(([from, to]) => {
    const text = code.slice(from, to);
    return text !== spot.empty && text.trim() !== "";
  });

/** Writes the value of one stretch into the others that hold the same place, as one edit. */
export function fillPlace(
  code: string,
  spots: readonly Spot[],
  target: Spot,
  source: Range,
): { edit: Edit; spots: Spot[]; lines: number; map: (offset: number) => number } | null {
  const value = code.slice(...source);
  const at = target.at;
  if (!value.trim() || at.every((range) => code.slice(...range) === value)) return null;
  const first = at[0]![0];
  const last = at[at.length - 1]![1];
  let text = "";
  let read = first;
  const filled: Range[] = [];
  for (const [from, to] of at) {
    text += code.slice(read, from);
    filled.push([first + text.length, first + text.length + value.length]);
    text += value;
    read = to;
  }
  const map = (offset: number) => {
    for (let i = at.length - 1; i >= 0; i -= 1)
      if (offset >= at[i]![1]) return offset + filled[i]![1] - at[i]![1];
    return offset;
  };
  return {
    edit: { from: first, to: last, text },
    spots: spots.map((spot) => ({
      ...spot,
      at: spot === target ? filled : spot.at.map(([from, to]): Range => [map(from), map(to)]),
    })),
    lines: new Set(filled.map(([from]) => lineAt(code.slice(0, first) + text, from))).size,
    map,
  };
}
