"use client";

import {
  Children,
  createContext,
  isValidElement,
  useContext,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type Ref,
} from "react";
import type { useRender } from "@base-ui/react/use-render";
import { cn, FigureText, useIsomorphicLayoutEffect } from "@merino-ui/core";
import { Badge } from "../badge/badge";
import { Card } from "../card/card";
import { Skeleton } from "../skeleton/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  type TooltipContentProps,
} from "../tooltip/tooltip";

export type StatDirection = "up" | "down" | "flat";
export type StatChangeTone = "success" | "danger" | "warning" | "neutral";
export type StatVariant = "plain" | "outline" | "raised";

const GroupContext = createContext<{ loading: boolean } | null>(null);

// Plain drops the card's frame and clipping, so a focus ring near the edge stays whole.
const variantProps: Record<
  StatVariant,
  { card: "ghost" | "outline" | "raised"; className: string }
> = {
  plain: {
    card: "ghost",
    className: "overflow-visible rounded-none border-0 bg-transparent p-0 shadow-none",
  },
  outline: { card: "outline", className: "" },
  raised: { card: "raised", className: "" },
};

export interface StatItemLabels extends Record<StatDirection, string> {
  /** Name of the definition's button, read before the stat's label. */
  definition: string;
}

const defaultLabels: StatItemLabels = {
  up: "Up",
  down: "Down",
  flat: "No change",
  definition: "Definition of",
};

const defaultTone: Record<StatDirection, StatChangeTone> = {
  up: "success",
  down: "danger",
  flat: "neutral",
};

/** A signed change such as "+12.4%" or "−3" says its own direction, so it need not be repeated. */
function directionOf(change: ReactNode): StatDirection {
  if (typeof change === "number") return change > 0 ? "up" : change < 0 ? "down" : "flat";
  if (typeof change !== "string") return "flat";
  const text = change.trim();
  if (text.startsWith("+")) return "up";
  if (text.startsWith("-") || text.startsWith("−")) return "down";
  return "flat";
}

/** Three runs of 0 to 9; a digit rests in the middle run, so a roll can go a whole turn either way. */
const reel = Array.from({ length: 30 }, (_, row) => String(row % 10));

/** Whether the figure's digits, read as one whole number, grew: 1,284 to 1,302 grows. */
function grew(next: string, previous: string): boolean {
  const before = previous.replace(/\D/g, "").replace(/^0+/, "");
  const after = next.replace(/\D/g, "").replace(/^0+/, "");
  return after.length === before.length ? after > before : after.length > before.length;
}

/** Puts a reel on a row with no roll; the layout read commits it before the transition returns. */
function jump(reelElement: HTMLElement, row: number) {
  reelElement.style.transition = "none";
  reelElement.style.transform = `translateY(-${row}lh)`;
  reelElement.dataset["row"] = String(row);
  void reelElement.offsetHeight;
  reelElement.style.transition = "";
}

/**
 * The figure's digits roll to a new value the way the number-tick recipe moves them: each digit is a
 * reel of rows behind a window one line tall, shifted with transform. A transition never runs on an
 * element's first style, so the first render and a figure arriving after loading show plain digits
 * and only a later change rolls. Each window is one line box tall, so every digit sits where the same
 * text would. The rows of a reel lie in one place and each moves itself down from there, so at rest the
 * reel's shift cancels out. Rows stacked by layout each round to a whole pixel, and a digit could miss
 * its line. The run wraps only at its spaces, never between two digits.
 *
 * Every reel turns the way the whole number moved: from 1,289 to 1,290 the last digit rolls on from
 * 9 to 0 instead of back through 8 to 1. A reel holds 0 to 9 three times and rests in the middle run;
 * a roll may end in the run above or below, and once it ends the reel jumps to the same digit in the
 * middle run, which looks the same.
 *
 * Reduced motion turns the roll off where the foundation's tokens would: under the system setting
 * unless the page sets data-motion, and under data-motion="reduced".
 */
function RollingFigure({ text }: { text: string }) {
  const figure = useRef<HTMLSpanElement>(null);
  const shown = useRef(text);
  useIsomorphicLayoutEffect(() => {
    const previous = shown.current;
    shown.current = text;
    const rising = grew(text, previous);
    for (const reelElement of figure.current?.querySelectorAll<HTMLElement>("[data-digit]") ?? []) {
      const digit = Number(reelElement.dataset["digit"]);
      const kept = reelElement.dataset["row"];
      // A new column has nowhere to roll from: it shows its digit in place.
      if (kept === undefined) {
        reelElement.dataset["row"] = String(digit + 10);
        continue;
      }
      let row = Number(kept);
      if (row % 10 === digit) continue;
      // Leave a full run of room in the direction of travel before the roll starts.
      if (rising && row >= 20) jump(reelElement, (row -= 10));
      if (!rising && row < 10) jump(reelElement, (row += 10));
      let to = row - (row % 10) + digit;
      if (rising && to < row) to += 10;
      if (!rising && to > row) to -= 10;
      reelElement.style.transform = `translateY(-${to}lh)`;
      reelElement.dataset["row"] = String(to);
    }
  }, [text]);
  return (
    <>
      <span className="sr-only">{text}</span>
      <span
        ref={figure}
        aria-hidden="true"
        data-slot="stat-figure"
        className="whitespace-nowrap *:data-[part=space]:whitespace-normal"
      >
        <FigureText
          text={text}
          digit={(digit) => (
            <span data-slot="stat-digit" className="h-[1lh] overflow-hidden">
              <span
                data-digit={digit}
                className={cn(
                  "grid transition-transform duration-(--merino-dur-slow) ease-(--merino-ease-standard)",
                  "motion-reduce:[:root:not([data-motion])_&]:transition-none in-data-[motion=reduced]:transition-none",
                )}
                style={{ transform: `translateY(-${Number(digit) + 10}lh)` }}
                onTransitionEnd={(event) => {
                  const reelElement = event.currentTarget;
                  const row = Number(reelElement.dataset["row"]);
                  if (event.target === reelElement && (row < 10 || row >= 20))
                    jump(reelElement, (row % 10) + 10);
                }}
              >
                {reel.map((numeral, row) => (
                  <span
                    key={row}
                    className="h-[1lh] [grid-area:1/1]"
                    style={{ transform: `translateY(${row}lh)` }}
                  >
                    {numeral}
                  </span>
                ))}
              </span>
            </span>
          )}
        />
      </span>
    </>
  );
}

function Arrow({ direction }: { direction: StatDirection }) {
  return (
    <svg
      viewBox="0 0 12 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {direction === "up" ? <path d="M6 9.5v-7M3 5.5l3-3 3 3" /> : null}
      {direction === "down" ? <path d="M6 2.5v7M3 6.5l3 3 3-3" /> : null}
      {direction === "flat" ? <path d="M2.5 6h7" /> : null}
    </svg>
  );
}

export interface StatItemProps extends Omit<
  useRender.ComponentProps<"div">,
  "className" | "style" | "ref" | "children"
> {
  /** What the number measures, such as "Revenue". */
  label: ReactNode;
  /** The figure, formatted by you: "EUR 48,200", "2.1%". */
  value: ReactNode;
  /** Smaller text after the value, such as "of 400". */
  suffix?: ReactNode;
  /** The change against the comparison period, formatted by you: "+12.4%". */
  change?: ReactNode;
  /** Direction of the change. Defaults to the sign of a text or number change: + up, - down, else flat. */
  direction?: StatDirection;
  /** Colour of the change. Defaults to success for up, danger for down, neutral for flat; set danger when a rise is bad news. */
  changeTone?: StatChangeTone;
  /** What the change is measured against, such as "vs last month". */
  note?: ReactNode;
  /** How the figure is defined, shown in a tooltip behind an info button beside the label. */
  definition?: ReactNode;
  /** Where the definition's tooltip mounts. Pass an element inside a themed subtree to inherit its theme. */
  container?: TooltipContentProps["container"];
  /** The words a screen reader says, for another language. */
  labels?: Partial<StatItemLabels>;
  /** Shows placeholders for the value and the change while the label stays. Inside a StatGroup it defaults to the group's. */
  loading?: boolean;
  /** Plain has no frame, outline draws a hairline card, raised a card with a shadow. Defaults to plain. Inside a StatGroup the group draws the frame. */
  variant?: StatVariant;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLElement>;
}

/** One figure with its label, an optional change, comparison note and definition. */
export function StatItem({
  label,
  value,
  suffix,
  change,
  direction,
  changeTone,
  note,
  definition,
  container,
  labels: labelsProp,
  loading,
  variant = "plain",
  className,
  style,
  render,
  ref,
  ...props
}: StatItemProps) {
  const labels = { ...defaultLabels, ...labelsProp };
  const group = useContext(GroupContext);
  const isLoading = loading ?? group?.loading ?? false;
  // A stat that waited for its data fades the figures in; one rendered with its data does not move.
  const [waited, setWaited] = useState(isLoading);
  if (isLoading && !waited) setWaited(true);
  const reveal =
    waited && !isLoading
      ? "transition-opacity duration-(--merino-enter-fade) ease-(--merino-ease-enter) starting:opacity-0"
      : null;

  const id = useId();
  const labelId = `${id}-label`;
  const definitionId = `${id}-definition`;
  const frame = variantProps[group ? "plain" : variant];
  const hasChange = change !== undefined && change !== null && change !== false;
  const resolvedDirection = direction ?? directionOf(change);
  const tone = changeTone ?? defaultTone[resolvedDirection];

  return (
    <Card
      ref={ref}
      render={render}
      variant={frame.card}
      interactive={false}
      style={style}
      {...props}
      data-slot="stat"
      data-variant={group ? "plain" : variant}
      data-state={isLoading ? "loading" : "ready"}
      aria-busy={isLoading || undefined}
      className={cn("min-w-0 gap-2", frame.className, className)}
    >
      <div
        data-slot="stat-label"
        className="flex min-h-5 items-center gap-1 text-ui-sm leading-ui-body font-(--merino-weight-medium) text-fg-muted"
      >
        <span id={labelId}>{label}</span>
        {definition ? (
          <Tooltip>
            <TooltipTrigger
              data-slot="stat-definition"
              aria-labelledby={`${definitionId} ${labelId}`}
              className={cn(
                "relative inline-flex size-5 shrink-0 cursor-help items-center justify-center rounded-full text-fg-subtle",
                "transition-colors duration-(--merino-dur-fast) ease-(--merino-ease-standard) hover:text-fg data-popup-open:text-fg",
                "pointer-coarse:after:absolute pointer-coarse:after:-inset-3 pointer-coarse:after:content-['']",
              )}
            >
              <span id={definitionId} className="sr-only">
                {labels.definition}
              </span>
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                className="size-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              >
                <circle cx="8" cy="8" r="6.25" />
                <path d="M8 7.5v3.25M8 5.25v.01" />
              </svg>
            </TooltipTrigger>
            <TooltipContent data-slot="stat-definition-content" container={container}>
              {definition}
            </TooltipContent>
          </Tooltip>
        ) : null}
      </div>
      <div
        data-slot="stat-value"
        className={cn(
          "flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 font-display leading-ui-title font-(--merino-weight-title) tracking-ui-title text-fg tabular-nums",
          group ? "text-ui-2xl @min-[56rem]/stat-group:text-ui-3xl" : "text-ui-3xl",
        )}
      >
        {isLoading ? (
          <Skeleton shape="text" className="my-[0.1em] w-[5.5em] max-w-full" />
        ) : (
          <>
            <span className={cn("min-w-0 break-words", reveal)}>
              {typeof value === "string" || typeof value === "number" ? (
                <RollingFigure text={String(value)} />
              ) : (
                value
              )}
            </span>
            {suffix ? (
              <span
                data-slot="stat-suffix"
                className={cn(
                  "text-ui-base font-(--merino-weight-regular) tracking-ui-body text-fg-muted",
                  reveal,
                )}
              >
                {suffix}
              </span>
            ) : null}
          </>
        )}
      </div>
      {isLoading ? (
        <div data-slot="stat-meta" className="flex min-h-5 items-center text-ui-sm">
          <Skeleton shape="text" className="w-32 max-w-full" />
        </div>
      ) : hasChange || note ? (
        <div
          data-slot="stat-meta"
          className={cn(
            "flex min-h-5 flex-wrap items-center gap-x-2 gap-y-1 text-ui-sm leading-ui-body text-fg-muted",
            reveal,
          )}
        >
          {hasChange ? (
            <Badge
              size="sm"
              tone={tone}
              data-slot="stat-change"
              data-direction={resolvedDirection}
              icon={<Arrow direction={resolvedDirection} />}
            >
              <span className="sr-only">{labels[resolvedDirection]} </span>
              {change}
            </Badge>
          ) : null}
          {note ? <span data-slot="stat-note">{note}</span> : null}
        </div>
      ) : null}
    </Card>
  );
}

export interface StatGroupProps extends Omit<
  useRender.ComponentProps<"div">,
  "className" | "style" | "ref"
> {
  /** Names the set for assistive technology, such as "This month". */
  label?: string;
  /** Shows every stat's placeholders and marks the group busy. A stat's own loading prop wins. */
  loading?: boolean;
  /** Plain has no frame, outline puts the row in a hairline card, raised in a card with a shadow. Defaults to plain. */
  variant?: StatVariant;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLElement>;
}

const groupFrame: Record<StatVariant, string> = {
  plain:
    "py-4 first:pt-0 last:pb-0 @min-[30rem]/stat-group:px-6 @min-[30rem]/stat-group:py-0 @min-[30rem]/stat-group:first:ps-0 @min-[30rem]/stat-group:last:pe-0",
  outline: "px-5 py-4 @min-[30rem]/stat-group:px-6 @min-[30rem]/stat-group:py-5",
  raised: "px-5 py-4 @min-[30rem]/stat-group:px-6 @min-[30rem]/stat-group:py-5",
};

/** Several stats in one row split by hairlines; below 480 px of its own width the row stacks. */
export function StatGroup({
  label,
  loading = false,
  variant = "plain",
  className,
  style,
  render,
  children,
  ref,
  ...props
}: StatGroupProps) {
  const frame = variantProps[variant];
  return (
    <GroupContext value={{ loading }}>
      <Card
        ref={ref}
        render={render}
        variant={frame.card}
        padding="none"
        interactive={false}
        style={style}
        {...props}
        data-slot="stat-group"
        data-variant={variant}
        aria-busy={loading || undefined}
        // A column shrinks a child that clips its overflow, as a card does, and would cut the figures off.
        className={cn("@container/stat-group w-full shrink-0 gap-0", frame.className, className)}
      >
        <ul
          aria-label={label}
          data-slot="stat-group-list"
          className={cn(
            "grid list-none grid-cols-1 divide-y divide-hairline",
            "@min-[30rem]/stat-group:auto-cols-fr @min-[30rem]/stat-group:grid-flow-col @min-[30rem]/stat-group:grid-cols-none @min-[30rem]/stat-group:divide-x @min-[30rem]/stat-group:divide-y-0",
          )}
        >
          {Children.toArray(children).map((child, index) => (
            <li
              key={isValidElement(child) ? (child.key ?? index) : index}
              data-slot="stat-group-item"
              className={cn("flex min-w-0 flex-col", groupFrame[variant])}
            >
              {child}
            </li>
          ))}
        </ul>
      </Card>
    </GroupContext>
  );
}
