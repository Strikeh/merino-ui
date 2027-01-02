"use client";

import {
  useCallback,
  useRef,
  type CSSProperties,
  type ReactNode,
  type Ref,
  type RefObject,
} from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import {
  cn,
  useControllableState,
  useElementDirection,
  useIsomorphicLayoutEffect,
} from "@merino-ui/core";

/** Path x of a top-level entry, in px: the middle of the 2 px stroke. */
const EDGE = 1;
/** How far (px) the line bends in beside a sub-heading: the difference between the two text indents. */
const INDENT = 12;
/** Half the height (px) of a bend, on each side of the edge between two rows. */
const BEND = 8;
/** How far (px) inside its row the lit part starts and ends. */
const INSET = 5;
/** The most (px along the path) the lit part stretches beyond its resting length while it travels. */
const STRETCH = 96;
/** Time to 99% of the way, as multiples of the layout spring's time, for each end of the lit part. */
const LEAD = 1.5;
const TAIL = 2.75;
/** A critically damped spring is 99% of the way there after this many times 1/omega. */
const SETTLED = 6.64;

interface Geometry {
  d: string;
  height: number;
  length: number;
  /** For each entry, where the lit part rests: two distances along the path. */
  rests: [number, number][];
}

/**
 * One path past every entry, bending where the level changes, with its length worked out here: the
 * lit part is placed by distance along the path, and jsdom has no SVG geometry to ask.
 */
function measure(rows: { top: number; bottom: number; x: number }[]): Geometry {
  const first = rows[0]!;
  const marks: [y: number, length: number][] = [[first.top, 0]];
  let d = `M${first.x} ${first.top}`;
  let x = first.x;
  let y = first.top;
  let length = 0;
  const walk = (nextX: number, nextY: number) => {
    length += Math.hypot(nextX - x, nextY - y);
    x = nextX;
    y = nextY;
    marks.push([y, length]);
  };
  rows.forEach((row, i) => {
    const next = rows[i + 1];
    if (!next) {
      d += `L${row.x} ${row.bottom}`;
      walk(row.x, row.bottom);
      return;
    }
    if (next.x === row.x) return;
    const edge = (row.bottom + next.top) / 2;
    d += `L${row.x} ${edge - BEND}C${row.x} ${edge} ${next.x} ${edge} ${next.x} ${edge + BEND}`;
    walk(row.x, edge - BEND);
    for (let step = 1; step <= 24; step++) {
      const t = step / 24;
      const u = 1 - t;
      walk(row.x + (next.x - row.x) * t * t * (3 - 2 * t), edge + BEND * (t * t * t - u * u * u));
    }
  });
  const at = (target: number) => {
    const end = marks.findIndex(([markY]) => markY >= target);
    if (end <= 0) return end === 0 ? 0 : length;
    const [fromY, from] = marks[end - 1]!;
    const [toY, to] = marks[end]!;
    return from + ((to - from) * (target - fromY)) / (toY - fromY);
  };
  return {
    d,
    height: rows[rows.length - 1]!.bottom,
    length,
    rests: rows.map((row) => [at(row.top + INSET), at(row.bottom - INSET)]),
  };
}

/** One step of a critically damped spring from `x` at speed `v` towards `target`. */
function spring(x: number, v: number, target: number, omega: number, dt: number) {
  const offset = x - target;
  const decay = Math.exp(-omega * dt);
  const c = (v + omega * offset) * dt;
  return [target + (offset + c) * decay, (v - omega * c) * decay] as const;
}

/**
 * Seconds the layout spring takes, 0 for no movement. The nearest data-motion switch wins over the
 * system setting, as the foundation's tokens do.
 */
function springSeconds(element: Element) {
  const setting = element.closest("[data-motion]")?.getAttribute("data-motion");
  if (setting === "reduced") return 0;
  if (setting !== "full" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)
    return 0;
  // The token is a duration and an easing; a minified stylesheet may write 272ms as .272s.
  const layout = getComputedStyle(element).getPropertyValue("--merino-spring-layout").trim();
  const time = /^([\d.]+)(ms|s)\b/.exec(layout);
  return time ? Number(time[1]) / (time[2] === "ms" ? 1000 : 1) : 0.272;
}

/**
 * The line beside a list of headings: it rests next to the link marked aria-current, bends in beside
 * links with data-level="2", and glides there, its leading end first, when the mark moves. Put it
 * after the list, inside a positioned box whose top is the list's top; the list is positioned too.
 */
export function OnThisPageLine({
  list,
  track,
  className,
}: {
  list: RefObject<HTMLUListElement | null>;
  /** Draws a faint line along the whole list. */
  track?: boolean;
  className?: string;
}) {
  const overlay = useRef<SVGSVGElement>(null);
  // Read from the element: the rtl: variant also matches a left-to-right part of a right-to-left page,
  // and a build for older browsers turns :dir(rtl) into a list of languages.
  const [direction, overlayRef] = useElementDirection<SVGSVGElement>("ltr", overlay);
  const trackPath = useRef<SVGPathElement>(null);
  const lit = useRef<SVGPathElement>(null);
  const motion = useRef({
    a: 0,
    b: 0,
    va: 0,
    vb: 0,
    ta: 0,
    tb: 0,
    frame: 0,
    then: 0,
    down: true,
    placed: false,
    d: "",
    length: 0,
  });

  const paint = useCallback(() => {
    const m = motion.current;
    const width = Math.max(4, m.b - m.a);
    lit.current?.setAttribute("stroke-dasharray", `${width} ${m.length}`);
    // A positive offset: browsers differ on negative ones.
    lit.current?.setAttribute("stroke-dashoffset", `${width + m.length - m.a}`);
  }, []);

  const stop = useCallback(() => {
    window.cancelAnimationFrame(motion.current.frame);
    motion.current.frame = 0;
  }, []);

  const update = useCallback(() => {
    const m = motion.current;
    const links = [...(list.current?.querySelectorAll<HTMLElement>(":scope > li > a") ?? [])];
    const current = links.findIndex((link) => link.hasAttribute("aria-current"));
    // A closed disclosure has no size; the line is placed afresh once it has one.
    if (current < 0 || links[current]!.offsetHeight === 0) {
      stop();
      m.placed = false;
      overlay.current?.setAttribute("opacity", "0");
      return;
    }
    const geometry = measure(
      links.map((link) => ({
        top: link.offsetTop,
        bottom: link.offsetTop + link.offsetHeight,
        x: link.dataset["level"] === "2" ? EDGE + INDENT : EDGE,
      })),
    );
    // Rows that moved (a font arriving, a name wrapping) take the line with them without a glide.
    const reshaped = geometry.d !== m.d;
    if (reshaped) {
      m.d = geometry.d;
      m.length = geometry.length;
      trackPath.current?.setAttribute("d", geometry.d);
      lit.current?.setAttribute("d", geometry.d);
      overlay.current?.setAttribute("height", `${geometry.height}`);
    }
    overlay.current?.setAttribute("opacity", "1");
    const [ta, tb] = geometry.rests[current]!;
    if (m.placed && !reshaped && ta === m.ta && tb === m.tb) return;
    const travel = ta + tb - m.a - m.b;
    if (Math.abs(travel) > 1) m.down = travel > 0;
    m.ta = ta;
    m.tb = tb;
    const seconds = springSeconds(overlay.current!);
    if (!m.placed || reshaped || seconds === 0) {
      stop();
      m.a = ta;
      m.b = tb;
      m.va = m.vb = 0;
      m.placed = true;
      paint();
      return;
    }
    if (m.frame !== 0) return;
    m.then = performance.now();
    const tick = () => {
      const time = performance.now();
      // A tab coming back from the background would otherwise finish the glide in one step.
      const dt = Math.min(0.064, (time - m.then) / 1000);
      m.then = time;
      const lead = SETTLED / (seconds * LEAD);
      const tail = SETTLED / (seconds * TAIL);
      [m.a, m.va] = spring(m.a, m.va, m.ta, m.down ? tail : lead, dt);
      [m.b, m.vb] = spring(m.b, m.vb, m.tb, m.down ? lead : tail, dt);
      const longest = m.tb - m.ta + STRETCH;
      if (m.b - m.a > longest) {
        if (m.down) m.a = m.b - longest;
        else m.b = m.a + longest;
      }
      const resting =
        Math.abs(m.a - m.ta) + Math.abs(m.b - m.tb) < 0.05 && Math.abs(m.va) + Math.abs(m.vb) < 1;
      if (resting) {
        m.a = m.ta;
        m.b = m.tb;
        m.va = m.vb = 0;
      }
      paint();
      m.frame = resting ? 0 : window.requestAnimationFrame(tick);
    };
    m.frame = window.requestAnimationFrame(tick);
  }, [list, paint, stop]);

  // Every render, after the DOM has the new aria-current and any new entries.
  useIsomorphicLayoutEffect(update);

  useIsomorphicLayoutEffect(() => {
    const resize =
      typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(() => update());
    if (list.current) resize?.observe(list.current);
    return () => {
      resize?.disconnect();
      stop();
      // Effects run again in development: the next update places the line afresh.
      motion.current.placed = false;
    };
  }, [list, update, stop]);

  return (
    <svg
      ref={overlayRef}
      aria-hidden="true"
      width={EDGE + INDENT + 1}
      height={0}
      opacity={0}
      fill="none"
      className={cn(
        "pointer-events-none absolute start-0 top-0 overflow-visible",
        direction === "rtl" && "-scale-x-100",
        className,
      )}
    >
      {track && (
        // Half a pixel to the start of the lit part, so the two share their outer edge.
        <path
          ref={trackPath}
          data-slot="on-this-page-track"
          transform="translate(-0.5 0)"
          className="stroke-hairline forced-colors:stroke-[GrayText]"
          strokeWidth={1}
        />
      )}
      <path
        ref={lit}
        data-slot="on-this-page-bar"
        className="stroke-fg forced-colors:stroke-[CanvasText]"
        strokeWidth={2}
        strokeLinecap="round"
      />
    </svg>
  );
}

export interface OnThisPageItem {
  /** The id of the heading this entry jumps to. */
  id: string;
  label: ReactNode;
  /** 2 indents a sub-heading under its parent. Defaults to 1. */
  level?: 1 | 2;
}

export interface OnThisPageProps extends Omit<
  useRender.ComponentProps<"nav">,
  "className" | "style" | "ref" | "children"
> {
  /** The headings of the page, in page order. Each needs a matching id on the page. */
  items: readonly OnThisPageItem[];
  /** Controlled id of the section in view. Pair with onValueChange. */
  value?: string;
  /** Initial section when uncontrolled, before the page has been measured. */
  defaultValue?: string;
  /** Called with the id of the section that comes into view as the page scrolls. */
  onValueChange?: (id: string) => void;
  /** Pixels from the top of the window a heading must pass before its section counts as in view. Defaults to 96. */
  offset?: number;
  /** The visible heading above the list. Pass null to show none. Defaults to "On this page". */
  heading?: ReactNode;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLElement>;
}

/**
 * Which section is in view: the last heading whose top has passed the offset, the first when none
 * has, and the last when the page is scrolled to its end, since a short last section never reaches the line.
 */
export function getActiveIndex(tops: readonly number[], offset: number, atEnd: boolean): number {
  if (tops.length === 0) return -1;
  if (atEnd) return tops.length - 1;
  let active = 0;
  tops.forEach((top, index) => {
    if (top <= offset) active = index;
  });
  return active;
}

/** A list of the page's headings that marks the section in view and glides a line to it as the page scrolls. */
export function OnThisPage({
  items,
  value,
  defaultValue,
  onValueChange,
  offset = 96,
  heading = "On this page",
  className,
  style,
  render,
  ref,
  ...props
}: OnThisPageProps) {
  const [active, setActive] = useControllableState<string | undefined>({
    value,
    defaultValue: defaultValue ?? items[0]?.id,
    onChange: onValueChange ? (next) => next !== undefined && onValueChange(next) : undefined,
  });
  const list = useRef<HTMLUListElement>(null);
  const idsKey = items.map((item) => item.id).join("\n");

  useIsomorphicLayoutEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const found = idsKey
        .split("\n")
        .map((id) => ({ id, el: document.getElementById(id) }))
        .filter((entry): entry is { id: string; el: HTMLElement } => entry.el !== null);
      if (found.length === 0) return;
      const atEnd =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      const index = getActiveIndex(
        found.map((entry) => entry.el.getBoundingClientRect().top),
        offset,
        atEnd,
      );
      const next = found[index]?.id;
      if (next !== undefined) setActive(next);
    };
    const schedule = () => {
      if (frame === 0) frame = window.requestAnimationFrame(measure);
    };
    measure();
    // Capture, because a scroll inside a container does not bubble to the window.
    document.addEventListener("scroll", schedule, { capture: true, passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      document.removeEventListener("scroll", schedule, { capture: true });
      window.removeEventListener("resize", schedule);
      window.cancelAnimationFrame(frame);
    };
  }, [idsKey, offset, setActive]);

  const hooks = { "data-slot": "on-this-page" } as Record<`data-${string}`, string>;

  return useRender({
    defaultTagName: "nav",
    render,
    ref,
    props: mergeProps<"nav">(
      {
        "aria-label": "On this page",
        ...hooks,
        style,
        className: cn("text-ui-sm", className),
        children: (
          <>
            {heading !== null && (
              <p
                data-slot="on-this-page-title"
                className="mb-2 text-ui-xs font-(--merino-label-weight) text-fg-muted"
              >
                {heading}
              </p>
            )}
            <div className="relative ps-px">
              <ul ref={list} className="relative m-0 list-none p-0">
                {items.map((item) => (
                  <li key={item.id}>
                    <a
                      data-slot="on-this-page-link"
                      data-level={item.level ?? 1}
                      href={`#${item.id}`}
                      aria-current={active === item.id ? "location" : undefined}
                      className={cn(
                        "block min-h-6 py-1 pe-2 text-fg-muted transition-colors duration-(--merino-dur-fast) ease-(--merino-ease-standard) hover:text-fg aria-[current=location]:text-fg forced-colors:aria-[current=location]:outline-2 forced-colors:aria-[current=location]:outline-solid forced-colors:aria-[current=location]:-outline-offset-4 forced-colors:aria-[current=location]:outline-[Highlight] forced-colors:aria-[current=location]:focus-visible:outline-4",
                        "pointer-coarse:flex pointer-coarse:min-h-(--merino-hit-min) pointer-coarse:items-center",
                        item.level === 2 ? "ps-6" : "ps-3",
                      )}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
              <OnThisPageLine list={list} track />
            </div>
          </>
        ),
      },
      props,
    ),
  });
}
