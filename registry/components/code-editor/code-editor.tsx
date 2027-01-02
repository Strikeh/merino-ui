"use client";

import {
  Fragment,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
  type TextareaHTMLAttributes,
} from "react";
import type { Field as BaseField } from "@base-ui/react/field";
import { cn, lineDirection, useIsomorphicLayoutEffect } from "@merino-ui/core";
import { Button } from "../button/button";
import { CopyButton } from "../copy-button/copy-button";
import { Field, FieldControl } from "../field/field";
import { Kbd } from "../kbd/kbd";
import { ScrollArea } from "../scroll-area/scroll-area";
import { codeLanguage, lineComment } from "./code-reader";
import {
  changedRange,
  codeHtml,
  fillPlace,
  findPlaces,
  indent,
  isFilled,
  Layer,
  lineAt,
  movePlaces,
  newLine,
  stepBack,
  toggleComment,
  type,
  type CodePlace,
  type Edit,
  type Mark,
  type Range,
  type Spot,
} from "./code-typing";

export { colorLines, codeClass, type CodeKind, type CodeToken } from "./code-reader";
export type { CodePlace } from "./code-typing";

export interface CodeEditorError {
  message: ReactNode;
  /** The line the error is on, counted from 1. It is marked, and a button jumps to it. */
  line?: number;
}

export interface CodeEditorLabels {
  copy: string;
  copied: string;
  /** After a copy while places are still open. */
  copiedOpen: (open: number) => string;
  copyFailed: string;
  /** Read with the label. */
  how: string;
  howPlaces: string;
  /** Shown in the header after Tab or Escape; {tab} and {esc} are drawn as keys. */
  tabIndents: string;
  tabNext: string;
  tabLeaves: string;
  /** Read out after Escape. */
  escaped: string;
  places: string;
  toFill: (name: string) => string;
  filled: (name: string) => string;
  count: (filled: number, total: number) => string;
  allFilled: string;
  filledLines: (name: string, lines: number) => string;
  line: (line: number) => string;
  outdent: string;
  indent: string;
}

const english: CodeEditorLabels = {
  copy: "Copy",
  copied: "Copied",
  copiedOpen: (open) => `Copied, ${open} ${open === 1 ? "place" : "places"} still to fill in`,
  copyFailed: "Could not copy",
  how: "Once you type, Tab indents. Press Escape, then Tab, to leave the editor.",
  howPlaces: "Tab goes from place to place and then leaves the editor.",
  tabIndents: "{tab} indents, {esc} then {tab} leaves",
  tabNext: "{tab} goes to the next place",
  tabLeaves: "{tab} now leaves the code",
  escaped: "Tab now leaves the code",
  places: "Places to fill in",
  toFill: (name) => `${name}, to fill in`,
  filled: (name) => `${name}, filled in`,
  count: (filled, total) => `${filled} of ${total} filled in`,
  allFilled: "All filled in",
  filledLines: (name, lines) => `${name} filled in on ${lines} ${lines === 1 ? "line" : "lines"}`,
  line: (line) => `Line ${line}`,
  outdent: "Outdent",
  indent: "Indent",
};

export interface CodeEditorProps extends Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  "className" | "style" | "value" | "defaultValue" | "onChange" | "wrap" | "rows" | "children"
> {
  /** Names the text box. It shows above the box; with a file name the box shows that instead. */
  label: ReactNode;
  /** Controlled code. */
  value?: string;
  /** Initial code of an uncontrolled editor. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** typescript, javascript, json, css, html, yaml, shell, python, sql or markdown; else plain text. */
  language?: string;
  /** Shown in the header, such as "account.json". */
  fileName?: string;
  /** Numbers the lines; a copy never takes the numbers. */
  lineNumbers?: boolean;
  /** Breaks long lines instead of scrolling sideways. */
  wrap?: boolean;
  /** Spaces one level of indent takes. */
  tabSize?: number;
  /** Shows the Copy button. */
  copyable?: boolean;
  /** Lines shown before the box scrolls. Without it the box grows with the code. */
  maxRows?: number;
  /** How code is coloured: every kind, the accent alone, or ink alone. */
  colors?: "full" | "accent" | "ink";
  /** What is wrong with the code. Your app checks it; the editor shows the outcome. */
  error?: string | CodeEditorError;
  /** Values the reader has to put in. Tab goes from one to the next. */
  places?: readonly CodePlace[];
  /** The words the editor writes, for another language. */
  labels?: Partial<CodeEditorLabels>;
  className?: string;
  style?: CSSProperties;
  /** The root element. Use textareaRef for the text box. */
  ref?: Ref<HTMLDivElement>;
  textareaRef?: Ref<HTMLTextAreaElement>;
}

/** Where the caret is: which place, and which of its stretches. */
interface At {
  spot: number;
  range: number;
}

interface View {
  places: { name: string; filled: boolean }[];
  current: number;
  digits: number;
  tip: "indent" | "next" | "leave";
}

const digitsOf = (code: string) => Math.max(2, String(code.split("\n").length).length);

const placeClass = {
  open: "rounded-[3px] bg-fill-hover text-fg underline decoration-dashed decoration-1 underline-offset-4 shadow-[0_0_0_2px_var(--merino-fill-hover)] [&_i]:text-inherit",
  openHere:
    "rounded-[3px] bg-accent-subtle text-fg underline decoration-dashed decoration-1 underline-offset-4 shadow-[0_0_0_2px_var(--merino-accent-subtle)] [&_i]:text-inherit",
  filled: "rounded-[3px]",
  filledHere:
    "rounded-[3px] bg-fill-hover text-fg shadow-[0_0_0_2px_var(--merino-fill-hover)] [&_i]:text-inherit",
  // A line filled from elsewhere arrives tinted and fades to nothing.
  just: "transition-[background-color,box-shadow] duration-(--merino-dur-slow) delay-(--merino-dur-slow) starting:bg-accent-subtle starting:shadow-[0_0_0_2px_var(--merino-accent-subtle)]",
};

const colorSets = {
  full: "",
  accent:
    "[--merino-code-name:var(--merino-accent-text)] [--merino-code-number:var(--merino-accent-text)] [--merino-code-string:var(--merino-accent-text)]",
  ink: "[--merino-code-name:var(--merino-fg)] [--merino-code-number:var(--merino-fg)] [--merino-code-string:var(--merino-fg-muted)]",
};

const symbolKeys = ["{", "}", "(", ")", '"', ":"];

function Icon({ d, className }: { d: string; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className={cn("size-3.5 flex-none", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={d} />
    </svg>
  );
}

/** A hint with its keys drawn as keys. */
function Hint({ hint }: { hint: string }) {
  return (
    <span data-slot="code-editor-tip" dir={lineDirection(hint)}>
      {hint.split(/(\{tab\}|\{esc\})/).map((part, index) => (
        <Fragment key={index}>
          {part === "{tab}" ? <Kbd keys="Tab" /> : part === "{esc}" ? <Kbd keys="Esc" /> : part}
        </Fragment>
      ))}
    </span>
  );
}

/** A text box for code that colours it as people type, with places to fill in. */
export function CodeEditor({
  label,
  value,
  defaultValue,
  onValueChange,
  language,
  fileName,
  lineNumbers = true,
  wrap = false,
  tabSize = 2,
  copyable = true,
  maxRows,
  colors = "full",
  error,
  places,
  labels,
  name,
  disabled = false,
  readOnly = false,
  className,
  style,
  ref,
  textareaRef,
  onKeyDown,
  onFocus,
  onBlur,
  onPointerDown,
  "aria-describedby": describedBy,
  ...textareaProps
}: CodeEditorProps) {
  const words: CodeEditorLabels = { ...english, ...labels };
  const id = codeLanguage(language);
  const editable = !disabled && !readOnly;
  const mistake =
    error === undefined || error === ""
      ? undefined
      : typeof error === "string"
        ? { message: error }
        : error;
  const errorLine = mistake?.line;
  const initialText = value ?? defaultValue ?? "";
  const howId = useId();
  const errorId = useId();

  const area = useRef<HTMLTextAreaElement>(null);
  const copyOfCode = useRef<HTMLPreElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const layer = useRef<Layer>(null);
  useImperativeHandle(textareaRef, () => area.current!, []);

  // What the key handlers read and write between renders.
  const [spotsAtFirst] = useState(() => findPlaces(initialText, places ?? []));
  const memory = useRef({
    spots: spotsAtFirst,
    /** The places of earlier texts, so an undo brings them back where they were. */
    seen: new Map<string, Spot[]>([[initialText, spotsAtFirst]]),
    text: initialText,
    at: null as At | null,
    /** Whether anything has been typed or clicked since focus arrived: until then Tab goes on. */
    live: false,
    /** After Escape, the next Tab leaves. */
    free: false,
    writing: false,
    just: new Set<number>(),
    lastKey: "",
    /** The move to the first open place, until it has run. */
    pending: null as (() => void) | null,
  });

  // Server and first client render alike; from then on the Layer owns these lines.
  const [markup] = useState(() => ({ __html: codeHtml(initialText, id) }));
  const [ready, setReady] = useState(false);
  const [view, setView] = useState<View>(() => ({
    places: spotsAtFirst.map((spot) => ({ name: spot.name, filled: isFilled(initialText, spot) })),
    current: -1,
    digits: digitsOf(initialText),
    tip: "indent",
  }));
  const [hint, setHint] = useState<"" | "tab" | "copied">("");
  const [said, setSaid] = useState("");

  const keepPlaces = () => {
    const state = memory.current;
    state.seen.set(state.text, state.spots);
    if (state.seen.size > 200) state.seen.delete(state.seen.keys().next().value!);
  };

  const here = (): At | null => {
    const box = area.current;
    if (!box || box.ownerDocument.activeElement !== box) return null;
    for (const [spot, { at }] of memory.current.spots.entries()) {
      const range = at.findIndex(
        ([from, to]) => box.selectionStart >= from && box.selectionEnd <= to,
      );
      if (range >= 0) return { spot, range };
    }
    return null;
  };

  /** Draws the places and the flagged lines, and tells React what of them it shows. */
  const refresh = () => {
    const box = area.current;
    const drawn = layer.current;
    if (!box || !drawn) return;
    const state = memory.current;
    const code = box.value;
    const at = here();
    const marks = new Map<number, Mark[]>();
    const stretches = state.spots
      .flatMap((spot, index) =>
        spot.at.map((range, part) => ({
          range,
          filled: isFilled(code, { ...spot, at: [range] }),
          current: at?.spot === index && at.range === part,
        })),
      )
      .sort((a, b) => a.range[0] - b.range[0]);
    let line = 0;
    let start = 0;
    for (const { range, filled, current } of stretches) {
      const [from, to] = range;
      for (let end = code.indexOf("\n", start); end >= 0 && end < from;) {
        line += 1;
        start = end + 1;
        end = code.indexOf("\n", start);
      }
      const look = filled
        ? current
          ? placeClass.filledHere
          : placeClass.filled
        : current
          ? placeClass.openHere
          : placeClass.open;
      const end = code.indexOf("\n", start);
      const stop = end < 0 ? code.length : end;
      const list = marks.get(line) ?? [];
      list.push([
        from - start,
        Math.min(to, stop) - start,
        state.just.has(from) ? cn(look, placeClass.just) : look,
      ]);
      marks.set(line, list);
    }
    drawn.mark(marks);
    const focused = box.ownerDocument.activeElement === box;
    drawn.flag("now", focused ? lineAt(code, box.selectionEnd) : -1);
    drawn.flag("error", errorLine === undefined ? -1 : errorLine - 1);
    const next: View = {
      places: state.spots.map((spot) => ({ name: spot.name, filled: isFilled(code, spot) })),
      current: at?.spot ?? -1,
      digits: digitsOf(code),
      tip: state.free ? "leave" : at ? "next" : "indent",
    };
    setView((old) => (JSON.stringify(old) === JSON.stringify(next) ? old : next));
  };

  /** Takes in a text that no key of ours made: a new value, a reset, or one the parent refused. */
  const sync = () => {
    const box = area.current;
    const state = memory.current;
    if (!box || box.value === state.text) return;
    state.text = box.value;
    state.at = null;
    state.spots = state.seen.get(box.value) ?? findPlaces(box.value, places ?? []);
    keepPlaces();
    layer.current?.draw(box.value, id);
    refresh();
  };

  /** Leaving a place writes its value into the other lines that hold it, as one step to undo. */
  const link = (at: At | null) => {
    const box = area.current;
    const state = memory.current;
    const spot = at && state.spots[at.spot];
    const source = spot?.at[at!.range];
    if (!box || !spot || !source || !editable) return;
    const filled = fillPlace(box.value, state.spots, spot, source);
    if (!filled) return;
    const selected: Range = [box.selectionStart, box.selectionEnd];
    state.writing = true;
    type(box, filled.edit);
    state.writing = false;
    state.spots = filled.spots;
    state.text = box.value;
    state.at = null;
    keepPlaces();
    const own = filled.map(source[0]);
    state.just = new Set(
      filled.spots[at.spot]!.at.map(([from]) => from).filter((from) => from !== own),
    );
    if (box.ownerDocument.activeElement === box)
      box.setSelectionRange(filled.map(selected[0]), filled.map(selected[1]));
    refresh();
    state.just = new Set();
    setSaid(words.filledLines(spot.name, filled.lines));
  };

  const caretMoved = () => {
    const state = memory.current;
    const box = area.current;
    if (!box || state.writing || box.ownerDocument.activeElement !== box) return;
    const at = here();
    const left = state.at;
    if (left && (at?.spot !== left.spot || at.range !== left.range)) link(left);
    state.at = here();
    refresh();
  };

  const go = (spot: number, range: number) => {
    const box = area.current;
    const target = memory.current.spots[spot]?.at[range];
    if (!box || !target) return;
    box.focus({ preventScroll: true });
    box.setSelectionRange(...target);
    caretMoved();
    copyOfCode.current?.children[lineAt(box.value, target[0])]?.scrollIntoView?.({
      block: "nearest",
      inline: "nearest",
    });
  };

  const firstOpen = (spot: Spot) => {
    const code = area.current!.value;
    return Math.max(
      0,
      spot.at.findIndex((range) => !isFilled(code, { ...spot, at: [range] })),
    );
  };

  const apply = (edit: Edit | null) => {
    if (edit) type(area.current!, edit);
  };

  const indentBy = (out: boolean) => {
    const box = area.current!;
    apply(indent(box.value, box.selectionStart, box.selectionEnd, tabSize, out));
  };

  /** True where the editor keeps the Tab for itself. */
  const takeTab = (back: boolean): boolean => {
    const state = memory.current;
    if (!state.spots.length) {
      if (state.live) indentBy(back);
      return state.live;
    }
    const box = area.current!;
    const at = here();
    if (!at && state.live) {
      indentBy(back);
      return true;
    }
    const all = state.spots
      .flatMap((spot, index) => spot.at.map((range, part) => ({ spot: index, part, range })))
      .sort((a, b) => a.range[0] - b.range[0]);
    const index = at ? all.findIndex((a) => a.spot === at.spot && a.part === at.range) : -1;
    const next = back
      ? all
          .slice(0, Math.max(0, index))
          .reverse()
          .find((a) => a.spot !== at?.spot)
      : all
          .slice(index + 1)
          .find((a) => a.spot !== at?.spot && !isFilled(box.value, state.spots[a.spot]!));
    link(state.at);
    if (next) go(next.spot, next.part);
    return Boolean(next);
  };

  const keyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    onKeyDown?.(event);
    const box = area.current!;
    if (event.defaultPrevented || event.nativeEvent.isComposing || !editable) return;
    const state = memory.current;
    // A Tab pressed before the move to the first place ran counts from that place.
    state.pending?.();
    const { key } = event;
    const mod = event.ctrlKey || event.metaKey;
    if (key === "Tab") {
      if (mod || event.altKey) return;
      if (state.free) {
        state.free = false;
        return;
      }
      if (takeTab(event.shiftKey)) {
        event.preventDefault();
        setHint("tab");
        refresh();
      }
      return;
    }
    if (key === "Escape") {
      // A dialog around the editor waits for the second Escape.
      if (state.live && !state.free) event.stopPropagation();
      state.free = true;
      setHint("tab");
      setSaid(words.escaped);
      refresh();
      return;
    }
    if (["Shift", "Control", "Alt", "Meta"].includes(key)) return;
    state.free = false;
    state.live = true;
    const { selectionStart: start, selectionEnd: end, value: code } = box;
    const marker = lineComment(id);
    let edit: Edit | null = null;
    if (mod && key === "/" && marker) edit = toggleComment(code, start, end, marker);
    else if (key === "Enter" && !mod && !event.altKey) edit = newLine(code, start, end, tabSize);
    else if (!mod) edit = stepBack(code, start, end, tabSize, key);
    if (!edit) return;
    event.preventDefault();
    apply(edit);
  };

  const input = (next: string) => {
    const box = area.current!;
    const state = memory.current;
    if (!state.writing) {
      const active = state.at ? (state.spots[state.at.spot]?.at[state.at.range] ?? null) : null;
      const kept = state.seen.get(next);
      const count = state.at ? state.spots[state.at.spot]?.at.length : 0;
      state.spots =
        kept ?? movePlaces(state.spots, changedRange(state.text, next, box.selectionStart), active);
      if (state.at && state.spots[state.at.spot]?.at.length !== count) state.at = null;
    }
    state.text = next;
    layer.current?.draw(next, id);
    if (!state.writing) {
      keepPlaces();
      refresh();
    }
    onValueChange?.(next);
    // A parent that keeps its value puts it back once this event is over, with no render of ours.
    queueMicrotask(sync);
  };

  const focus = (event: FocusEvent<HTMLTextAreaElement>) => {
    onFocus?.(event);
    const state = memory.current;
    if (state.lastKey !== "Tab") return refresh();
    state.live = false;
    state.free = false;
    const code = event.currentTarget.value;
    const open = editable ? state.spots.findIndex((spot) => !isFilled(code, spot)) : -1;
    if (open < 0) return refresh();
    state.pending = () => {
      state.pending = null;
      go(open, firstOpen(state.spots[open]!));
    };
    // After the browser has put its own caret back.
    setTimeout(() => state.pending?.());
  };

  const blur = (event: FocusEvent<HTMLTextAreaElement>) => {
    onBlur?.(event);
    // The window losing focus leaves the box focused: nobody left the place.
    if (event.currentTarget.ownerDocument.activeElement === event.currentTarget) return;
    const state = memory.current;
    const left = state.at;
    state.at = null;
    state.pending = null;
    state.free = false;
    setHint((old) => (old === "tab" ? "" : old));
    link(left);
    refresh();
  };

  // Listeners on the document call the latest closures through this.
  const latest = useRef({ caretMoved, sync });
  useIsomorphicLayoutEffect(() => {
    latest.current = { caretMoved, sync };
  });

  useIsomorphicLayoutEffect(() => {
    layer.current = new Layer(copyOfCode.current!);
    setReady(true);
  }, []);

  useIsomorphicLayoutEffect(() => {
    layer.current!.draw(area.current!.value, id);
    refresh();
  }, [id, errorLine, editable]);

  useIsomorphicLayoutEffect(() => {
    sync();
  }, [value]);

  const placeKey = JSON.stringify(places ?? []);
  const placesDrawn = useRef(placeKey);
  useIsomorphicLayoutEffect(() => {
    if (placesDrawn.current === placeKey) return;
    placesDrawn.current = placeKey;
    const state = memory.current;
    state.spots = findPlaces(state.text, places ?? []);
    state.seen = new Map([[state.text, state.spots]]);
    state.at = null;
    refresh();
  }, [placeKey]);

  useEffect(() => {
    const box = area.current!;
    const doc = box.ownerDocument;
    const selection = () => latest.current.caretMoved();
    const key = (event: globalThis.KeyboardEvent) => (memory.current.lastKey = event.key);
    const press = () => (memory.current.lastKey = "");
    const reset = () => setTimeout(() => latest.current.sync());
    const form = box.form;
    doc.addEventListener("selectionchange", selection);
    doc.addEventListener("keydown", key, true);
    doc.addEventListener("pointerdown", press, true);
    form?.addEventListener("reset", reset);
    return () => {
      doc.removeEventListener("selectionchange", selection);
      doc.removeEventListener("keydown", key, true);
      doc.removeEventListener("pointerdown", press, true);
      form?.removeEventListener("reset", reset);
    };
  }, []);

  // Base UI gives a viewport that scrolls a tab stop of its own. Here the text box inside it is the
  // stop, and the browser scrolls to its caret.
  useEffect(() => {
    const viewport = scroller.current!.querySelector<HTMLElement>(
      '[data-slot="scroll-area-viewport"]',
    )!;
    const hold = () => {
      if (viewport.tabIndex !== -1) viewport.tabIndex = -1;
    };
    hold();
    const watch = new MutationObserver(hold);
    watch.observe(viewport, { attributeFilter: ["tabindex"] });
    return function release() {
      watch.disconnect();
    };
  }, []);

  useEffect(() => {
    if (hint !== "copied") return;
    const timer = setTimeout(() => setHint(""), 2000);
    return () => clearTimeout(timer);
  }, [hint]);

  const shown = editable ? view.places : [];
  const done = shown.filter((place) => place.filled).length;
  const open = shown.length - done;
  const hintText =
    view.tip === "leave" ? words.tabLeaves : view.tip === "next" ? words.tabNext : words.tabIndents;
  const tally = done === shown.length ? words.allFilled : words.count(done, shown.length);
  // The press must not take focus from the code: the caret stays, and the phone keeps its keyboard.
  const keepFocus = (event: MouseEvent) => event.preventDefault();
  const keys: { content: ReactNode; name?: string; insert?: string; out?: boolean }[] = [
    {
      name: words.outdent,
      content: <Icon d="M2 3.5h12M8 8h6M8 12.5h6M4.5 6.5 2 9l2.5 2.5" />,
      out: true,
    },
    {
      name: words.indent,
      content: <Icon d="M2 3.5h12M8 8h6M8 12.5h6M2 6.5 4.5 9 2 11.5" />,
      out: false,
    },
    ...symbolKeys.map((symbol) => ({ content: symbol, insert: symbol })),
  ];
  const pressKey = ({ insert, out = false }: (typeof keys)[number]) => {
    const box = area.current!;
    box.focus({ preventScroll: true });
    memory.current.live = true;
    if (insert === undefined) indentBy(out);
    else apply({ from: box.selectionStart, to: box.selectionEnd, text: insert });
  };

  return (
    <div
      ref={ref}
      data-slot="code-editor"
      data-state={disabled ? "disabled" : mistake ? "invalid" : readOnly ? "readonly" : "default"}
      data-language={id}
      data-colors={colors}
      className={cn("w-full min-w-0 text-fg", colorSets[colors], className)}
      style={style}
    >
      <Field
        label={
          fileName === undefined ? (
            label
          ) : (
            <>
              {label} {fileName}
            </>
          )
        }
        name={name}
        disabled={disabled}
        invalid={mistake !== undefined}
        className={cn(
          "[&>[data-slot=field-error]]:hidden",
          fileName !== undefined && "[&>[data-slot=field-label]]:sr-only",
        )}
      >
        <div
          data-slot="code-editor-box"
          data-pane=""
          className={cn(
            // The fill is Code block's, so code looks the same whether it can be edited or not; the line is a field's.
            "group/code flex min-w-0 flex-col overflow-hidden rounded-card border border-(--merino-field-border) bg-fill shadow-(--merino-field-shadow)",
            "transition-[border-color] duration-(--merino-dur-fast) ease-(--merino-ease-standard)",
            "hover:[--merino-field-border:var(--merino-border-control)] has-[textarea:focus-visible]:border-ring has-[textarea:focus-visible]:outline-2 has-[textarea:focus-visible]:outline-offset-2 has-[textarea:focus-visible]:outline-ring",
            // A glass pane drops its border, and this one says the code is refused.
            mistake &&
              !disabled &&
              "not-has-[textarea:focus-visible]:border-(--merino-danger-mark,var(--merino-danger))!",
            disabled && "border-(--merino-control-edge) shadow-none",
          )}
        >
          <div
            data-slot="code-editor-header"
            className="flex min-h-11 items-center justify-end gap-2 ps-4 pe-1.5"
          >
            {fileName === undefined ? null : (
              <span
                aria-hidden="true"
                data-slot="code-editor-file"
                dir="ltr"
                className="me-auto max-w-2/3 min-w-12 shrink-0 truncate font-code text-ui-xs text-fg-muted"
              >
                {fileName}
              </span>
            )}
            <span
              data-slot="code-editor-hint"
              data-on={hint ? "" : undefined}
              aria-hidden="true"
              className={cn(
                "min-w-0 truncate text-ui-xs text-fg-muted opacity-0 transition-opacity duration-(--merino-dur-fast) ease-(--merino-ease-standard) data-on:opacity-100",
                // A touch screen has no Tab key, but it does need to hear what a copy left open.
                hint !== "copied" && "pointer-coarse:invisible",
              )}
            >
              {hint === "copied" ? (
                <span dir={lineDirection(words.copiedOpen(open))}>{words.copiedOpen(open)}</span>
              ) : editable ? (
                <Hint hint={hintText} />
              ) : null}
            </span>
            {copyable ? (
              <CopyButton
                iconOnly
                size="sm"
                variant="ghost"
                copyLabel={words.copy}
                copiedLabel={open ? words.copiedOpen(open) : words.copied}
                failedLabel={words.copyFailed}
                value={() => {
                  link(memory.current.at);
                  return area.current!.value;
                }}
                onCopyResult={(copied) => {
                  if (copied && open) setHint("copied");
                }}
              />
            ) : null}
          </div>
          <ScrollArea
            ref={scroller}
            dir="ltr"
            orientation={maxRows === undefined ? "horizontal" : "both"}
            fade={false}
            // The box draws the focus ring; one around the viewport would be cut by it.
            className="[--code-line:1.25rem] has-focus-visible:shadow-none pointer-coarse:[--code-line:1.5rem]"
            style={{ "--code-rows": maxRows } as CSSProperties}
            viewportClassName={cn(
              "shadow-none!",
              maxRows !== undefined && "max-h-[calc(var(--code-rows)*var(--code-line)+0.75rem)]",
            )}
          >
            <div
              data-slot="code-editor-code"
              className={cn(
                "relative grid pb-3 font-code text-ui-sm leading-(--code-line) pointer-coarse:text-base",
                wrap ? "min-w-0" : "min-w-max",
              )}
              style={
                {
                  "--code-pad": lineNumbers ? `calc(${view.digits}ch + 1.75rem)` : "1rem",
                  tabSize,
                } as CSSProperties
              }
            >
              <pre
                ref={copyOfCode}
                data-slot="code-editor-lines"
                aria-hidden="true"
                translate="no"
                dangerouslySetInnerHTML={markup}
                className={cn(
                  "col-start-1 row-start-1 m-0 ps-(--code-pad) pe-4 font-code tracking-normal [font-variant-ligatures:none] [counter-reset:code] forced-colors:invisible",
                  // The numbers are drawn by the hidden copy, and the text box has none of its own.
                  lineNumbers && "forced-colors:[&>div]:before:visible",
                  disabled && "text-fg-disabled [&_i]:text-inherit",
                  wrap ? "[overflow-wrap:anywhere] whitespace-pre-wrap" : "whitespace-pre",
                  "[&>div]:relative [&>div]:min-h-(--code-line) [&>div]:[counter-increment:code]",
                  "[&>[data-error]]:-ms-(--code-pad) [&>[data-error]]:-me-4 [&>[data-error]]:bg-danger-subtle [&>[data-error]]:ps-(--code-pad) [&>[data-error]]:pe-4",
                  lineNumbers && [
                    "[&>div]:before:absolute [&>div]:before:start-[calc(-1*var(--code-pad))] [&>div]:before:w-[calc(var(--code-pad)-1rem)] [&>div]:before:text-end [&>div]:before:text-fg-subtle [&>div]:before:tabular-nums [&>div]:before:content-[counter(code)]",
                    "group-focus-within/code:[&>[data-now]]:before:text-fg [&>[data-error]]:before:start-0 [&>[data-error]]:before:text-danger-text!",
                  ],
                )}
              />
              <FieldControl
                ref={area as unknown as Ref<HTMLInputElement>}
                render={<textarea rows={1} cols={1} />}
                value={value}
                defaultValue={defaultValue}
                onValueChange={input}
                disabled={disabled}
                {...(textareaProps as BaseField.Control.Props)}
                {...({
                  readOnly,
                  wrap: wrap ? "soft" : "off",
                  spellCheck: false,
                  autoCapitalize: "off",
                  autoComplete: "off",
                  autoCorrect: "off",
                  dir: "ltr",
                  "data-slot": "code-editor-text",
                  "aria-describedby":
                    [editable ? howId : "", mistake ? errorId : "", describedBy ?? ""]
                      .join(" ")
                      .trim() || undefined,
                  onKeyDown: keyDown,
                  onFocus: focus,
                  onBlur: blur,
                  onPointerDown: (event: React.PointerEvent<HTMLTextAreaElement>) => {
                    onPointerDown?.(event);
                    memory.current.pending = null;
                    memory.current.live = true;
                    memory.current.free = false;
                  },
                } as object)}
                className={cn(
                  "relative z-1 col-start-1 row-start-1 m-0 block size-full min-h-0 resize-none appearance-none overflow-hidden rounded-none border-0 bg-transparent py-0 ps-(--code-pad) pe-4 font-code text-[length:inherit] leading-[inherit] tracking-normal text-fg caret-fg shadow-none outline-none [font-variant-ligatures:none] focus-visible:shadow-none!",
                  "placeholder:text-fg-muted placeholder:[-webkit-text-fill-color:var(--merino-fg-muted)] selection:bg-accent-subtle disabled:cursor-not-allowed disabled:text-fg-disabled",
                  wrap ? "[overflow-wrap:anywhere] whitespace-pre-wrap" : "whitespace-pre",
                  // Until the copy is drawn and in step, the box shows its own text.
                  ready &&
                    "text-transparent [-webkit-text-fill-color:transparent] selection:text-transparent forced-colors:text-[CanvasText] forced-colors:[-webkit-text-fill-color:CanvasText]",
                )}
              />
            </div>
          </ScrollArea>
          {mistake ? (
            <div
              id={errorId}
              data-slot="code-editor-error"
              className="flex items-baseline gap-2 px-4 pb-3 text-ui-sm text-danger-text"
            >
              {errorLine === undefined ? null : (
                <Button
                  variant="link"
                  size="sm"
                  className="h-auto shrink-0 px-0 text-danger-text decoration-current pointer-coarse:min-h-(--merino-hit-min)"
                  onClick={() => {
                    const box = area.current!;
                    const lines = box.value.split("\n").slice(0, errorLine);
                    const end = lines.join("\n").length;
                    box.focus({ preventScroll: true });
                    box.setSelectionRange(end, end);
                    memory.current.live = true;
                  }}
                >
                  <span dir={lineDirection(words.line(errorLine))}>{words.line(errorLine)}</span>
                </Button>
              )}
              <span dir={lineDirection(mistake.message)}>{mistake.message}</span>
            </div>
          ) : null}
          {shown.length ? (
            <div
              role="group"
              aria-label={words.places}
              data-slot="code-editor-places"
              className="flex flex-wrap items-center gap-2 px-3 pb-3"
            >
              {shown.map((place, index) => (
                <Button
                  key={place.name}
                  variant={place.filled ? "ghost" : "secondary"}
                  size="sm"
                  data-slot="code-editor-place"
                  data-filled={place.filled ? "" : undefined}
                  data-current={view.current === index ? "" : undefined}
                  aria-label={(place.filled ? words.filled : words.toFill)(place.name)}
                  className="pointer-coarse:min-h-(--merino-hit-min) data-current:outline-[1.5px] data-current:outline-fg data-filled:text-fg-muted"
                  onMouseDown={keepFocus}
                  onClick={() => {
                    memory.current.live = true;
                    go(index, firstOpen(memory.current.spots[index]!));
                  }}
                >
                  {place.filled ? (
                    <Icon
                      d="m3.5 8.5 3 3 6-7"
                      className="[stroke-dasharray:20] [stroke-dashoffset:0] transition-[stroke-dashoffset] duration-(--merino-dur-slow) ease-(--merino-ease-standard) starting:[stroke-dashoffset:20]"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="size-3.5 shrink-0 rounded-full border border-dashed border-border-control"
                    />
                  )}
                  <span dir="auto">{place.name}</span>
                </Button>
              ))}
              <span
                data-slot="code-editor-count"
                className="ms-auto pe-1 text-ui-xs text-fg-muted tabular-nums"
              >
                <span dir={lineDirection(tally)}>{tally}</span>
              </span>
            </div>
          ) : null}
          {editable ? (
            <div
              data-slot="code-editor-keys"
              className="hidden gap-1 px-1.5 pb-2 pointer-coarse:group-focus-within/code:flex"
              dir="ltr"
            >
              {keys.map((key) => (
                <Button
                  key={key.name ?? key.insert}
                  tabIndex={-1}
                  aria-label={key.name}
                  className="h-11 min-w-0 flex-1 px-0 font-code text-base"
                  onMouseDown={keepFocus}
                  onClick={() => pressKey(key)}
                >
                  {key.content}
                </Button>
              ))}
            </div>
          ) : null}
        </div>
      </Field>
      {editable ? (
        <span id={howId} className="sr-only">
          {shown.length ? words.howPlaces : words.how}
        </span>
      ) : null}
      <span role="status" className="sr-only">
        {said}
      </span>
    </div>
  );
}
