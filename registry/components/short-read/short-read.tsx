"use client";

import { useCallback, useEffect, useRef, useState, type ReactElement } from "react";
import type { ComponentPropsWithRef } from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import {
  cn,
  lineDirection,
  useControllableState,
  useIsomorphicLayoutEffect,
  usePrefersReducedMotion,
} from "@merino-ui/core";
import { Button } from "../button/button";
import { Slider } from "../slider/slider";
import { fitting, readingOrder, readingStops, stopFor, type ReadStop } from "./short-read-model";
import { TextTravel } from "./short-read-motion";
import {
  gapParts,
  restoreText,
  scanText,
  showParts,
  type PartKind,
  type TextScan,
} from "./short-read-text";

/** Seconds of reading, or the whole text. */
export type ShortReadValue = number | "all";

export type ShortReadLeft = Readonly<Record<PartKind, number>>;

export interface ShortReadLabels {
  /** Stands before the time. */
  have: string;
  /** Names the slider. */
  slider: string;
  /** The button that shows the whole text. */
  all: string;
  /** The button that shows only the 1s. */
  point: string;
  /** The end line of the whole text. */
  whole: string;
  /** The end line of a shortened text: what is left out, and how long it takes to read. */
  left: (counts: ShortReadLeft, time: string) => string;
  /** Names a mark where parts are left out. */
  show: (count: number) => string;
  /** What the slider says: the time, and how many parts it shows. */
  value: (time: string, shown: number, total: number) => string;
}

const NAMES: Record<PartKind, [one: string, many: string]> = {
  sentences: ["sentence", "sentences"],
  paragraphs: ["paragraph", "paragraphs"],
  listItems: ["list item", "list items"],
  pictures: ["picture", "pictures"],
  codeBlocks: ["piece of code", "pieces of code"],
  tables: ["table", "tables"],
  quotes: ["quote", "quotes"],
};

const defaultLabels: ShortReadLabels = {
  have: "I have",
  slider: "The time you have",
  all: "Read it all",
  point: "Just the point",
  whole: "This is the whole text.",
  left: (counts, time) => {
    const bits = (Object.keys(NAMES) as PartKind[])
      .filter((kind) => counts[kind] > 0)
      .map((kind) => `${counts[kind]} ${NAMES[kind][counts[kind] === 1 ? 0 : 1]}`);
    return `Left out: ${new Intl.ListFormat("en").format(bits)}, about ${time} more.`;
  },
  show: (count) =>
    count === 1 ? "Show 1 part left out here" : `Show ${count} parts left out here`,
  value: (time, shown, total) => `${time}, ${shown} of ${total} parts`,
};

function timeText(seconds: number, locale: string, unitDisplay: "short" | "long"): string {
  const minutes = Math.floor(seconds / 60);
  const rest = Math.round(seconds % 60);
  const format = (value: number, unit: "minute" | "second") =>
    new Intl.NumberFormat(locale, { style: "unit", unit, unitDisplay }).format(value);
  return [minutes ? format(minutes, "minute") : "", rest || !minutes ? format(rest, "second") : ""]
    .filter(Boolean)
    .join(" ");
}

interface Info {
  stops: ReadStop[];
  index: number;
  locale: string;
  shown: number;
  total: number;
  left: ShortReadLeft;
  leftSeconds: number;
  map: { weight: number; on: boolean; first: boolean }[];
}

const NOTHING_LEFT: ShortReadLeft = {
  sentences: 0,
  listItems: 0,
  paragraphs: 0,
  pictures: 0,
  codeBlocks: 0,
  tables: 0,
  quotes: 0,
};

/** The nearest data-motion switch wins over the system setting, as the foundation's tokens do. */
function wantsLessMotion(element: Element, systemReduced: boolean): boolean {
  const setting = element.closest("[data-motion]")?.getAttribute("data-motion");
  return setting === "reduced" || (setting !== "full" && systemReduced);
}

const scrollerOf = (element: Element): Element | null => {
  for (let at = element.parentElement; at; at = at.parentElement) {
    if (at === document.body || at === document.documentElement) return null;
    if (/auto|scroll/.test(getComputedStyle(at).overflowY) && at.scrollHeight > at.clientHeight)
      return at;
  }
  return null;
};

/**
 * Notes what stands just under the stuck bar and returns what scrolls it back there once the text has
 * changed, so the reader keeps their place.
 */
function holdPlace(text: HTMLElement, bar: HTMLElement, marks: Element[]): () => void {
  const under = bar.getBoundingClientRect().bottom;
  if (text.getBoundingClientRect().top >= under - 1) return () => {};
  const rects = marks.map((el) => el.getBoundingClientRect());
  const first = rects.findIndex((rect) => rect.height > 0 && rect.bottom > under);
  return () => {
    for (let i = first; i >= 0; i -= 1) {
      const el = marks[i]!;
      const was = rects[i]!;
      if (!was.height || el.closest("[data-short-read-off]")) continue;
      const by = el.getBoundingClientRect().top - was.top;
      const scroller = scrollerOf(text);
      if (by) (scroller ?? window).scrollBy({ top: by, behavior: "instant" });
      return;
    }
  };
}

const warned = new Set<string>();
function warn(message: string): void {
  if (process.env.NODE_ENV === "production" || warned.has(message)) return;
  warned.add(message);
  console.warn(`ShortRead: ${message}`);
}

// Where the caller's own styles say nothing, plain HTML from a CMS still reads as a text.
const textClass = [
  "[:where(&_p)]:my-3 [:where(&_li)]:my-1 [:where(&_figure)]:my-3",
  "[:where(&_h1,&_h2,&_h3,&_h4,&_h5,&_h6)]:font-display",
  "[:where(&_h1)]:mt-2 [:where(&_h1)]:mb-3 [:where(&_h1)]:text-ui-3xl [:where(&_h1)]:font-semibold",
  "[:where(&_h2)]:mt-5 [:where(&_h2)]:mb-2 [:where(&_h2)]:text-ui-xl [:where(&_h2)]:font-semibold",
  "[:where(&_h3)]:mt-4 [:where(&_h3)]:mb-1.5 [:where(&_h3)]:text-ui-lg [:where(&_h3)]:font-semibold",
  "[:where(&_h4)]:mt-3 [:where(&_h4)]:mb-1 [:where(&_h4)]:font-semibold",
  "[:where(&_ul)]:my-3 [:where(&_ul)]:list-disc [:where(&_ul)]:ps-5",
  "[:where(&_ol)]:my-3 [:where(&_ol)]:list-decimal [:where(&_ol)]:ps-5",
  "[:where(&_a)]:underline [:where(&_a)]:underline-offset-2",
  "[:where(&_blockquote)]:my-3 [:where(&_blockquote)]:border-s-2 [:where(&_blockquote)]:border-hairline [:where(&_blockquote)]:ps-3",
  "[:where(&_pre)]:my-3 [:where(&_pre)]:overflow-x-auto [:where(&_pre)]:rounded-card [:where(&_pre)]:border [:where(&_pre)]:border-(--merino-control-edge) [:where(&_pre)]:bg-fill [:where(&_pre)]:px-3.5 [:where(&_pre)]:py-3 [:where(&_pre,&_code)]:font-code [:where(&_pre)]:text-ui-sm",
  "[:where(&_img)]:max-w-full [:where(&_figcaption)]:mt-1.5 [:where(&_figcaption)]:text-ui-sm [:where(&_figcaption)]:text-fg-muted",
  // A hidden part takes no room but stays findable: content-visibility needs a box that is not inline.
  "not-print:[&_[hidden=until-found]]:absolute! not-print:[&_[hidden=until-found]]:block! not-print:[&_[hidden=until-found]]:m-0! not-print:[&_[hidden=until-found]]:border-0! not-print:[&_[hidden=until-found]]:p-0!",
  "not-print:[&_li[hidden=until-found]]:list-item! print:[&_[hidden=until-found]]:[content-visibility:visible]",
  "not-print:[&_[data-short-read-away]]:text-fg-muted!",
  "[&_[data-short-read-moving]]:[-webkit-text-fill-color:transparent] [&_[data-short-read-moving]]:decoration-transparent [&_[data-short-read-moving]_*]:decoration-transparent",
  "[&_[data-short-read-focus]:focus-visible]:rounded-xs [&_[data-short-read-focus]:focus-visible]:outline-2 [&_[data-short-read-focus]:focus-visible]:outline-offset-2 [&_[data-short-read-focus]:focus-visible]:outline-ring",
].join(" ");

export interface ShortReadProps extends Omit<
  ComponentPropsWithRef<"div">,
  "defaultValue" | "onChange"
> {
  /** The time the reader has, in seconds, or "all". */
  value?: ShortReadValue;
  defaultValue?: ShortReadValue;
  onValueChange?: (value: ShortReadValue) => void;
  /** Reading speed. Left out, it follows the language. */
  wordsPerMinute?: number;
  labels?: Partial<ShortReadLabels>;
  /** The language of the text, for its speed, its word count and the times. */
  locale?: string;
}

export function ShortRead({
  value: valueProp,
  defaultValue = "all",
  onValueChange,
  wordsPerMinute,
  labels: labelsProp,
  locale,
  className,
  children,
  ...props
}: ShortReadProps) {
  const [value, setValue] = useControllableState<ShortReadValue>({
    value: valueProp,
    defaultValue,
    onChange: (next) => onValueChange?.(next),
  });
  const [info, setInfo] = useState<Info | null>(null);
  const [version, setVersion] = useState(0);
  const systemReduced = usePrefersReducedMotion();
  const labels = { ...defaultLabels, ...labelsProp };

  const textRef = useRef<HTMLDivElement>(null);
  const coverRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const sliderRef = useRef<HTMLDivElement>(null);
  const travel = useRef<TextTravel | null>(null);
  const observer = useRef<MutationObserver | null>(null);
  const opened = useRef(new Set<Element>());
  const scanned = useRef<TextScan | null>(null);
  const lastValue = useRef<ShortReadValue | undefined>(undefined);
  const moveNext = useRef(false);

  /** Brings the text to the value: shows its parts, hides the rest and moves what stays. */
  const run = (animate: boolean) => {
    const text = textRef.current;
    const bar = barRef.current;
    if (!text || !bar || !coverRef.current || !endRef.current) return;
    travel.current ??= new TextTravel(text, coverRef.current, endRef.current);
    const language = locale ?? text.closest("[lang]")?.getAttribute("lang") ?? "en";
    const scan = scanText(text, language, wordsPerMinute);
    scanned.current = scan;
    const { parts } = scan;
    const order = readingOrder(parts);
    const stops = readingStops(parts, order);
    const index = stopFor(stops, value);
    const fits = fitting(parts, order, stops[index]!.budget);
    const shown = new Set(parts.filter((part, i) => fits.has(i) || opened.current.has(part.el)));

    if (scan.loose !== null && parts.some((part) => part.level < 4))
      warn(`"${scan.loose.slice(0, 40)}" is outside every part, so it always shows.`);
    if (parts.length > 0 && !parts.some((part) => part.level === 1))
      warn('mark what must always show with data-read="1".');

    const less = wantsLessMotion(text, systemReduced);
    const was = animate && !less ? travel.current.read() : null;
    const keep = holdPlace(text, bar, [...text.querySelectorAll("h1, h2, h3, h4, [data-read], p")]);
    travel.current.stop();
    showParts(text, scan, shown, labels.show);
    keep();
    if (was) travel.current.play(was);
    else if (animate) travel.current.fade();
    // The observer is for the caller's changes, not these.
    observer.current?.takeRecords();

    const left = { ...NOTHING_LEFT };
    let leftSeconds = 0;
    for (const part of parts) {
      if (shown.has(part)) continue;
      left[part.kind] += 1;
      leftSeconds += part.seconds;
    }
    setInfo({
      stops,
      index,
      locale: language,
      shown: shown.size,
      total: parts.length,
      left,
      leftSeconds,
      map: parts.map((part, i) => ({
        weight: part.seconds,
        on: shown.has(part),
        first: i > 0 && parts[i - 1]!.section !== part.section,
      })),
    });
  };
  const runRef = useRef(run);
  useIsomorphicLayoutEffect(() => {
    runRef.current = run;
  });

  useIsomorphicLayoutEffect(() => {
    const changed = lastValue.current !== undefined && lastValue.current !== value;
    // What was opened stays open until the time changes.
    if (changed) opened.current.clear();
    lastValue.current = value;
    runRef.current(changed || moveNext.current);
    moveNext.current = false;
  }, [value, version, locale, wordsPerMinute]);

  useIsomorphicLayoutEffect(() => {
    const text = textRef.current!;
    const watcher = new MutationObserver(() => setVersion((v) => v + 1));
    watcher.observe(text, {
      attributes: true,
      attributeFilter: ["data-read", "data-read-seconds"],
      characterData: true,
      childList: true,
      subtree: true,
    });
    observer.current = watcher;
    return () => {
      watcher.disconnect();
      travel.current?.stop();
      travel.current = null;
      lastValue.current = undefined;
      restoreText(text);
    };
  }, []);

  useEffect(() => {
    const text = textRef.current!;
    const partsAround = (target: Element) => {
      const parts = scanned.current?.parts ?? [];
      const holding = parts.filter((part) => part.el.contains(target));
      return holding.length ? holding : parts.filter((part) => target.contains(part.el));
    };
    /** Opens the parts that keep a linked element hidden. */
    const openLinked = (hash: string): Element | null => {
      let id = hash.slice(1);
      try {
        id = decodeURIComponent(id);
      } catch {
        // A lone % in a hash is no escape; the id is then the hash as written.
      }
      const target = id ? document.getElementById(id) : null;
      if (!target || !text.contains(target) || !target.closest("[data-short-read-off]"))
        return null;
      for (const part of partsAround(target)) opened.current.add(part.el);
      runRef.current(false);
      return target;
    };
    const onHash = () => openLinked(window.location.hash)?.scrollIntoView();
    // Before the browser follows the link: a second press on one link fires no hashchange.
    const onLink = (event: MouseEvent) => {
      const link = (event.target as Element).closest?.("a[href]");
      if (!(link instanceof HTMLAnchorElement) || !link.hash) return;
      const here = new URL(window.location.href);
      if (link.origin === here.origin && link.pathname === here.pathname) openLinked(link.hash);
    };
    const onGap = (event: MouseEvent) => {
      const button = (event.target as Element).closest('[data-slot="short-read-gap"]');
      const held = button && text.contains(button) ? gapParts.get(button) : undefined;
      if (!held) return;
      for (const el of held) opened.current.add(el);
      runRef.current(true);
      const first = held[0]!;
      if (!first.hasAttribute("tabindex")) {
        first.setAttribute("tabindex", "-1");
        first.setAttribute("data-short-read-focus", "");
        first.addEventListener(
          "blur",
          () => {
            first.removeAttribute("tabindex");
            first.removeAttribute("data-short-read-focus");
          },
          { once: true },
        );
      }
      first.focus({ preventScroll: true });
    };
    // The browser found words in a hidden part and is about to show them.
    const onMatch = (event: Event) => {
      const part = scanned.current?.parts.find((candidate) => candidate.el === event.target);
      if (!part) return;
      opened.current.add(part.el);
      runRef.current(false);
    };
    // Paper has no slider, so it gets the whole text.
    const beforePrint = () => {
      travel.current?.stop();
      restoreText(text);
      observer.current?.takeRecords();
    };
    const afterPrint = () => runRef.current(false);

    text.addEventListener("click", onGap);
    text.addEventListener("beforematch", onMatch);
    document.addEventListener("click", onLink, true);
    window.addEventListener("hashchange", onHash);
    window.addEventListener("beforeprint", beforePrint);
    window.addEventListener("afterprint", afterPrint);
    onHash();
    return () => {
      text.removeEventListener("click", onGap);
      text.removeEventListener("beforematch", onMatch);
      document.removeEventListener("click", onLink, true);
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("beforeprint", beforePrint);
      window.removeEventListener("afterprint", afterPrint);
    };
  }, []);

  const stops = info?.stops ?? [];
  const last = Math.max(0, stops.length - 1);
  const index = info?.index ?? last;
  const seconds = stops[index]?.seconds ?? 0;
  const language = info?.locale ?? locale ?? "en";
  const whole = !info || info.shown === info.total;
  const valueText = info
    ? labels.value(timeText(seconds, language, "long"), info.shown, info.total)
    : undefined;

  // Base UI gives a range input's value text only as a formatted number, so it is set here.
  useIsomorphicLayoutEffect(() => {
    const input = sliderRef.current?.querySelector("input");
    if (input && valueText) input.setAttribute("aria-valuetext", valueText);
  });

  const pick = useCallback(
    (next: ShortReadValue) => {
      opened.current.clear();
      moveNext.current = true;
      setVersion((v) => v + 1);
      setValue(next);
    },
    [setValue],
  );

  // Before the text is measured the button holds its place, unseen, so the bar and end line keep
  // their height.
  const toggle = (!info || last > 0) && (
    <Button size="sm" onClick={() => pick(whole ? stops[0]!.seconds : "all")}>
      <span dir={lineDirection(whole ? labels.point : labels.all)}>
        {whole ? labels.point : labels.all}
      </span>
    </Button>
  );
  const endText = whole
    ? labels.whole
    : labels.left(
        info.left,
        timeText(Math.max(5, Math.round(info.leftSeconds / 5) * 5), language, "long"),
      );

  return (
    <div
      data-slot="short-read"
      data-state={whole ? "whole" : "short"}
      className={cn("@container relative [overflow-anchor:none] text-fg", className)}
      {...props}
    >
      <div
        ref={barRef}
        data-slot="short-read-bar"
        className={cn(
          "sticky top-(--merino-short-read-top,0px) z-10 mb-4 flex flex-wrap items-center gap-x-3 bg-(--merino-short-read-bg,var(--merino-bg)) py-1 text-ui-base print:hidden",
          // Kept in the layout until the text is measured, so nothing jumps when it is.
          !info && "invisible",
        )}
      >
        <span data-slot="short-read-have" className="whitespace-nowrap text-fg-muted">
          <span dir={lineDirection(labels.have)}>{labels.have}</span>
        </span>
        <output
          data-slot="short-read-time"
          className="min-w-[6.4em] font-medium whitespace-nowrap tabular-nums @max-[480px]:flex-1"
        >
          <bdi>{timeText(seconds, language, "short")}</bdi>
        </output>
        <div
          ref={sliderRef}
          data-slot="short-read-slider"
          className="flex min-h-11 min-w-24 flex-1 items-center px-[9px] @max-[480px]:order-1 @max-[480px]:basis-full"
        >
          <Slider
            aria-label={labels.slider}
            className="w-full"
            min={0}
            max={Math.max(1, last)}
            value={last > 0 ? index : 1}
            disabled={last === 0}
            onValueChange={(next) => {
              const to = next as number;
              pick(to >= last ? "all" : stops[to]!.seconds);
            }}
          />
        </div>
        {toggle}
        <div
          aria-hidden="true"
          data-slot="short-read-map"
          className={cn(
            "flex h-[3px] basis-full items-end @max-[480px]:order-2",
            info && info.map.length <= 60 && "gap-0.5",
          )}
        >
          {info?.map.map((part, i) => (
            <span
              key={i}
              data-on={part.on ? "" : undefined}
              style={{ flexGrow: part.weight }}
              className={cn(
                "min-w-0 basis-0 transition-[height] duration-(--merino-dur-base) ease-(--merino-ease-standard) motion-reduce:transition-none in-data-[motion=reduced]:transition-none",
                part.on
                  ? "h-[3px] bg-fg forced-colors:bg-[CanvasText]"
                  : "h-px bg-border-control forced-colors:bg-[GrayText]",
                part.first && "ms-1.5",
              )}
            />
          ))}
        </div>
      </div>
      <div
        data-slot="short-read-body"
        // A wide table or code block in the text is the caller's, without a slot to draw the fine bar on.
        data-scrollbars="fine"
        className={cn("relative", textClass)}
      >
        <div ref={textRef} data-slot="short-read-text">
          {children}
        </div>
        <div
          ref={coverRef}
          aria-hidden="true"
          inert
          data-slot="short-read-layer"
          className="pointer-events-none absolute inset-0 z-[1] print:hidden"
        />
      </div>
      <div
        ref={endRef}
        data-slot="short-read-end"
        className={cn(
          "mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-hairline pt-3.5 text-ui-base text-fg-muted print:hidden",
          !info && "invisible",
        )}
      >
        <span dir={lineDirection(endText)}>{endText}</span>
        {toggle}
      </div>
    </div>
  );
}

export interface ReadProps extends useRender.ComponentProps<"span"> {
  /** 1 always shows; 2 comes with more time, then 3. */
  level: 1 | 2 | 3;
  /** How long the part takes, where counting its words would be wrong, such as for a diagram. */
  seconds?: number;
  render?: ReactElement;
}

/** Marks one part of a short read. The same as writing `data-read` on the element yourself. */
export function Read({ level, seconds, render, ...props }: ReadProps) {
  return useRender({
    defaultTagName: "span",
    render,
    props: mergeProps<"span">(
      { "data-read": level, "data-read-seconds": seconds } as Record<string, unknown>,
      props,
    ),
  });
}
