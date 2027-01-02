"use client";

import {
  useEffect,
  useRef,
  useState,
  useId,
  type CSSProperties,
  type KeyboardEvent,
  type Ref,
} from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn, useControllableState, useIsomorphicLayoutEffect } from "@merino-ui/core";

/* ---------- Calendar math ---------- */
/**
 * Calendar math on ISO dates (YYYY-MM-DD). Every calculation runs on UTC day numbers, never on a
 * local Date, so a daylight-saving change or the machine's time zone can never move a day.
 */

export interface CalendarMonth {
  year: number;
  /** 0 for January. */
  month: number;
}

const MS_PER_DAY = 86_400_000;

const pad = (n: number, width: number): string => String(n).padStart(width, "0");

/** Days since 1970-01-01 for a year, zero-based month and day. */
function dayNumber(year: number, month: number, day: number): number {
  const date = new Date(0);
  date.setUTCFullYear(year, month, day);
  return Math.round(date.getTime() / MS_PER_DAY);
}

function fromDayNumber(days: number): { year: number; month: number; day: number } {
  const date = new Date(days * MS_PER_DAY);
  return { year: date.getUTCFullYear(), month: date.getUTCMonth(), day: date.getUTCDate() };
}

export function calendarToIso(year: number, month: number, day: number): string {
  return `${pad(year, 4)}-${pad(month + 1, 2)}-${pad(day, 2)}`;
}

/** Parses a real calendar date; "2026-02-30" and malformed text give null. */
export function calendarParseIso(
  iso: string | null | undefined,
): { year: number; month: number; day: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso ?? "");
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const back = fromDayNumber(dayNumber(year, month, day));
  return back.year === year && back.month === month && back.day === day
    ? { year, month, day }
    : null;
}

export function calendarAddDays(iso: string, days: number): string {
  const parsed = calendarParseIso(iso);
  if (!parsed) return iso;
  const next = fromDayNumber(dayNumber(parsed.year, parsed.month, parsed.day) + days);
  return calendarToIso(next.year, next.month, next.day);
}

/** Moves by whole months and keeps the day, or the month's last day when it is shorter. */
export function calendarAddMonths(iso: string, months: number): string {
  const parsed = calendarParseIso(iso);
  if (!parsed) return iso;
  const total = parsed.year * 12 + parsed.month + months;
  const year = Math.floor(total / 12);
  const month = total - year * 12;
  return calendarToIso(year, month, Math.min(parsed.day, calendarDaysInMonth(year, month)));
}

export function calendarDaysInMonth(year: number, month: number): number {
  return dayNumber(year, month + 1, 1) - dayNumber(year, month, 1);
}

/** 0 for Sunday through 6 for Saturday. */
export function calendarWeekday(iso: string): number {
  const parsed = calendarParseIso(iso);
  if (!parsed) return 0;
  return (((dayNumber(parsed.year, parsed.month, parsed.day) + 4) % 7) + 7) % 7;
}

export function calendarMonthOf(iso: string): CalendarMonth {
  const parsed = calendarParseIso(iso);
  return parsed ? { year: parsed.year, month: parsed.month } : { year: 1970, month: 0 };
}

export function calendarShiftMonth(from: CalendarMonth, months: number): CalendarMonth {
  const total = from.year * 12 + from.month + months;
  const year = Math.floor(total / 12);
  return { year, month: total - year * 12 };
}

export const calendarCompareMonths = (a: CalendarMonth, b: CalendarMonth): number =>
  a.year * 12 + a.month - (b.year * 12 + b.month);

/** Weeks of a month as rows of seven; days of the neighbouring months are null. */
export function calendarMonthWeeks(
  { year, month }: CalendarMonth,
  weekStartsOn: number,
): Array<Array<string | null>> {
  const first = calendarToIso(year, month, 1);
  const lead = (calendarWeekday(first) - weekStartsOn + 7) % 7;
  const cells: Array<string | null> = Array.from({ length: lead }, () => null);
  for (let day = 1; day <= calendarDaysInMonth(year, month); day += 1) {
    cells.push(calendarToIso(year, month, day));
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, row) => cells.slice(row * 7, row * 7 + 7));
}

/** The locale the runtime formats in when none is passed, so the week start follows the same locale as the labels. */
export function calendarDefaultLocale(): string {
  return new Intl.DateTimeFormat().resolvedOptions().locale;
}

/** Start of the week (0 Sunday to 6 Saturday) a locale uses; the fallback applies where the runtime lacks week data. */
export function calendarLocaleWeekStart(locale: string | undefined, fallback = 0): number {
  try {
    const intl = new Intl.Locale(locale ?? calendarDefaultLocale()) as Intl.Locale & {
      getWeekInfo?: () => { firstDay: number };
      weekInfo?: { firstDay: number };
    };
    const info = intl.getWeekInfo?.() ?? intl.weekInfo;
    return info ? info.firstDay % 7 : fallback;
  } catch {
    return fallback;
  }
}

/**
 * Formats a calendar date. Always in UTC: the ISO date has no time zone to shift. Gregorian by default:
 * the grid and the typed text are Gregorian, so a locale's own calendar (Buddhist years, Hijri months) would mislabel them.
 * A caller may pass its own `calendar` option, as the Pro date range picker does to keep its shipped labels.
 */
export function calendarFormat(
  locale: string | undefined,
  iso: string,
  options: Intl.DateTimeFormatOptions,
): string {
  const parsed = calendarParseIso(iso);
  if (!parsed) return iso;
  const date = new Date(0);
  date.setUTCFullYear(parsed.year, parsed.month, parsed.day);
  return new Intl.DateTimeFormat(locale, {
    calendar: "gregory",
    ...options,
    timeZone: "UTC",
  }).format(date);
}

/** True when a date lies outside min or max or is marked unavailable. The one rule Calendar and its hosts share. */
export function calendarIsUnavailable(
  iso: string,
  limits: { min?: string; max?: string; isDateDisabled?: (iso: string) => boolean },
): boolean {
  return (
    (limits.min !== undefined && iso < limits.min) ||
    (limits.max !== undefined && iso > limits.max) ||
    (limits.isDateDisabled?.(iso) ?? false)
  );
}

/** The local calendar date of "now" as ISO. */
export function calendarTodayIso(now: Date = new Date()): string {
  return calendarToIso(now.getFullYear(), now.getMonth(), now.getDate());
}

/* ---------- Component ---------- */

/**
 * Internal. How a host that wraps Calendar keeps its own conventions: its data-slot names, the locale's own
 * calendar in labels, and the locale assumed when none is passed. Not part of the public API.
 */
export interface CalendarHost {
  slotNames?: Partial<Record<"month" | "title" | "grid" | "nav" | "day", string>>;
  localeCalendar?: boolean;
  defaultLocale?: string;
}

export interface CalendarLabels {
  /** Names the whole when there is no aria-label. */
  calendar: string;
  previousMonth: string;
  nextMonth: string;
}

const defaultLabels: CalendarLabels = {
  calendar: "Calendar",
  previousMonth: "Previous month",
  nextMonth: "Next month",
};

export interface CalendarProps {
  /** Controlled date, an ISO string (YYYY-MM-DD), or null for none. Pair with onValueChange. */
  value?: string | null;
  /** Initial date of an uncontrolled calendar. */
  defaultValue?: string | null;
  /** Called with the ISO date a person chooses. */
  onValueChange?: (value: string) => void;
  /** Called each time a person activates an available day, including the day already chosen, which onValueChange skips. */
  onDayActivate?: (value: string) => void;
  /** BCP 47 tag for month names, weekdays, digits and the first day of the week. Defaults to the runtime's. */
  locale?: string;
  /** First day of the week, 0 Sunday to 6 Saturday. Used only where the runtime has no week data for the locale. */
  weekStartsOn?: number;
  /** Earliest ISO date that can be chosen. */
  min?: string;
  /** Latest ISO date that can be chosen. */
  max?: string;
  /** Marks single days as unavailable. */
  isDateDisabled?: (iso: string) => boolean;
  /** Today as an ISO date. Defaults to the machine's date; pass it for server rendering and tests. */
  today?: string;
  /** Months drawn side by side. */
  months?: number;
  /** The date that holds focus and decides the first month shown when no date is chosen. Defaults to the chosen date, or today. */
  defaultFocusedDate?: string;
  /** Draws a band from one date to another, for a host that chooses ranges. */
  range?: { start: string; end: string } | null;
  /** Dates drawn as chosen besides the value, for a host that chooses ranges. */
  marked?: ReadonlyArray<string | null>;
  /** Called with the date the pointer or focus is on, and with null when the pointer leaves. */
  onDayPreview?: (iso: string | null) => void;
  /** The words of its own, for another language. Dates follow the locale. */
  labels?: Partial<CalendarLabels>;
  /** @internal Used by the Pro date range picker; not documented API. */
  host?: CalendarHost;
  className?: string;
  style?: CSSProperties;
  /** The root element. */
  ref?: Ref<HTMLDivElement>;
  /** Renders the root as another element. */
  render?: useRender.ComponentProps<"div">["render"];
  /** Other attributes go to the root. */
  [attribute: `data-${string}`]: string | undefined;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  id?: string;
}

const icon = {
  "aria-hidden": true,
  viewBox: "0 0 16 16",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

export function Calendar({
  value: valueProp,
  defaultValue,
  onValueChange,
  onDayActivate,
  locale,
  weekStartsOn,
  min,
  max,
  isDateDisabled,
  today: todayProp,
  months: monthsProp = 1,
  defaultFocusedDate,
  range,
  marked,
  onDayPreview,
  labels: labelsProp,
  host,
  className,
  style,
  ref,
  render,
  "aria-label": ariaLabel,
  ...rest
}: CalendarProps) {
  const [value, setValue] = useControllableState<string | null>({
    value: valueProp,
    defaultValue: defaultValue ?? null,
    onChange: (next) => {
      if (next) onValueChange?.(next);
    },
  });
  const [clock] = useState(() => calendarTodayIso());
  const today = todayProp ?? clock;
  const labels = { ...defaultLabels, ...labelsProp };
  const slotNames = host?.slotNames;
  const startOfWeek = calendarLocaleWeekStart(locale ?? host?.defaultLocale, weekStartsOn ?? 0);
  const format = (iso: string, options: Intl.DateTimeFormatOptions) =>
    calendarFormat(
      locale,
      iso,
      host?.localeCalendar ? { ...options, calendar: undefined } : options,
    );
  const count = Math.max(1, Math.floor(monthsProp));

  const clampDate = (iso: string) => (min && iso < min ? min : max && iso > max ? max : iso);
  const anchorDate = clampDate(value ?? defaultFocusedDate ?? today);
  const [month, setMonth] = useState<CalendarMonth>(() => calendarMonthOf(anchorDate));
  const [focusDate, setFocusDate] = useState(anchorDate);

  const ids = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const pendingFocus = useRef(false);

  const unavailable = (iso: string) => calendarIsUnavailable(iso, { min, max, isDateDisabled });

  const showMonthOf = (iso: string) => {
    const target = calendarMonthOf(iso);
    setMonth((current) => {
      if (calendarCompareMonths(target, current) < 0) return target;
      if (calendarCompareMonths(target, calendarShiftMonth(current, count - 1)) > 0)
        return calendarShiftMonth(target, 1 - count);
      return current;
    });
  };

  // A value changed from outside (typed text, a quick pick) moves the view to it.
  const [seenValue, setSeenValue] = useState(value);
  if (seenValue !== value) {
    setSeenValue(value);
    if (value) {
      setFocusDate(clampDate(value));
      showMonthOf(clampDate(value));
    }
  }

  const moveFocus = (iso: string) => {
    const next = clampDate(iso);
    pendingFocus.current = true;
    setFocusDate(next);
    showMonthOf(next);
  };

  useEffect(() => {
    if (!pendingFocus.current) return;
    pendingFocus.current = false;
    rootRef.current?.querySelector<HTMLElement>(`[data-date="${focusDate}"]`)?.focus();
  }, [focusDate, month]);

  const select = (iso: string) => {
    if (unavailable(iso)) return;
    setFocusDate(iso);
    setValue(iso);
    onDayActivate?.(iso);
  };

  const onGridKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const rtl =
      getComputedStyle(event.currentTarget).direction === "rtl" ||
      event.currentTarget.closest("[dir]")?.getAttribute("dir") === "rtl";
    const side = rtl ? -1 : 1;
    const weekday = (calendarWeekday(focusDate) - startOfWeek + 7) % 7;
    const moves: Record<string, string> = {
      ArrowRight: calendarAddDays(focusDate, side),
      ArrowLeft: calendarAddDays(focusDate, -side),
      ArrowDown: calendarAddDays(focusDate, 7),
      ArrowUp: calendarAddDays(focusDate, -7),
      Home: calendarAddDays(focusDate, -weekday),
      End: calendarAddDays(focusDate, 6 - weekday),
      PageDown: calendarAddMonths(focusDate, event.shiftKey ? 12 : 1),
      PageUp: calendarAddMonths(focusDate, event.shiftKey ? -12 : -1),
    };
    const target = moves[event.key];
    if (target) {
      event.preventDefault();
      moveFocus(target);
      return;
    }
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      select(focusDate);
    }
  };

  const leftMonth = month;
  const lastMonth = calendarShiftMonth(month, count - 1);
  const canGoBack = !min || calendarCompareMonths(calendarMonthOf(min), leftMonth) < 0;
  const canGoForward = !max || calendarCompareMonths(calendarMonthOf(max), lastMonth) > 0;
  // The grid is one tab stop. After a month change the focused day may be off screen, so the first day takes it.
  const shownFocus =
    calendarCompareMonths(calendarMonthOf(focusDate), leftMonth) >= 0 &&
    calendarCompareMonths(calendarMonthOf(focusDate), lastMonth) <= 0
      ? focusDate
      : calendarToIso(leftMonth.year, leftMonth.month, 1);

  const weekdays = Array.from({ length: 7 }, (_, offset) =>
    calendarAddDays("2023-01-01", (startOfWeek + offset) % 7),
  );
  const weekdayNames = (weekday: "long" | "short" | "narrow") =>
    weekdays.map((iso) => format(iso, { weekday }));
  const longNames = weekdayNames("long");
  const shortNames = weekdayNames("short");
  const numbers = new Intl.NumberFormat(locale);

  const low = range ? (range.start < range.end ? range.start : range.end) : null;
  const high = range ? (range.start < range.end ? range.end : range.start) : null;

  // One month gives way to a column too narrow for seven full days, down to 24 px a day, the least target
  // WCAG 2.2 AA allows. Months side by side keep their full days: in a container that scrolls, days that
  // give way would shrink to the least width first. A month is never narrower than its seven days, or the
  // next one would lie over it.
  const least =
    count === 1
      ? { day: "min-w-6", month: "min-w-42" }
      : {
          day: "min-w-(--merino-control-h-md) pointer-coarse:min-w-(--merino-hit-min)",
          month:
            "min-w-[calc(7*var(--merino-control-h-md))] pointer-coarse:min-w-[calc(7*var(--merino-hit-min))]",
        };

  // In some languages the short name of a day is a whole word, and seven of them are wider than a phone. A
  // month without room for its short names writes the locale's narrow ones. Its heading then asks for the
  // width the short ones need, so the month still grows with its container and they come back.
  const monthRef = useRef<HTMLDivElement>(null);
  const namesKey = [count, ...shortNames].join(" ");
  const [crowded, setCrowded] = useState<{ names: string; needed: number } | null>(null);
  const needed = crowded?.names === namesKey ? crowded.needed : null;
  const shownNames = needed === null ? shortNames : weekdayNames("narrow");
  useIsomorphicLayoutEffect(() => {
    const box = monthRef.current;
    const grid = box?.querySelector("table");
    if (!box || !grid) return;
    const read = () => {
      if (needed !== null) {
        if (box.clientWidth >= needed) setCrowded(null);
      } else if (grid.offsetWidth > box.clientWidth) {
        setCrowded({ names: namesKey, needed: grid.offsetWidth });
      }
    };
    read();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(read);
    observer.observe(box);
    // The table alone widens when the web font arrives after the first layout.
    observer.observe(grid);
    return () => observer.disconnect();
  }, [namesKey, needed]);

  const navButton = (direction: -1 | 1, enabled: boolean) => (
    <button
      type="button"
      data-slot={slotNames?.nav ?? "calendar-nav"}
      data-direction={direction === -1 ? "previous" : "next"}
      aria-label={direction === -1 ? labels.previousMonth : labels.nextMonth}
      disabled={!enabled}
      onClick={() => setMonth((current) => calendarShiftMonth(current, direction))}
      className="inline-flex size-(--merino-control-h-sm) cursor-pointer items-center justify-center rounded-button border border-(--merino-control-edge) text-fg-muted transition-colors duration-(--merino-dur-fast) ease-(--merino-ease-standard) hover:bg-fill-hover hover:text-fg disabled:cursor-not-allowed disabled:text-fg-disabled disabled:hover:bg-transparent pointer-coarse:size-(--merino-hit-min)"
    >
      <svg {...icon} className="size-4 [[dir=rtl]_&:not([dir=rtl]_[dir=ltr]_*)]:-scale-x-100">
        <path d={direction === -1 ? "m10 3.5-4.5 4.5 4.5 4.5" : "m6 3.5 4.5 4.5-4.5 4.5"} />
      </svg>
    </button>
  );

  const renderMonth = (shown: CalendarMonth, index: number) => {
    const titleId = `${ids}-month-${index}`;
    const first = index === 0;
    const last = index === count - 1;
    const date = calendarToIso(shown.year, shown.month, 1);
    // Keyed by position, not month: the navigation buttons stay mounted across months and keep keyboard focus.
    return (
      <div
        key={index}
        ref={first ? monthRef : undefined}
        data-slot={slotNames?.month ?? "calendar-month"}
        // A track with a minimum of 0 keeps the names out of the least width a container gives the month.
        // Otherwise one that shrinks to fit would grow with them, and the month would never look too narrow.
        className={cn("grid grid-cols-1 content-start gap-2", least.month)}
      >
        <div
          className="flex max-w-full items-center justify-between gap-2"
          style={needed === null ? undefined : { width: needed }}
        >
          <span className="inline-flex size-(--merino-control-h-sm) pointer-coarse:size-(--merino-hit-min)">
            {first ? navButton(-1, canGoBack) : null}
          </span>
          <div
            id={titleId}
            aria-live="polite"
            data-slot={slotNames?.title ?? "calendar-title"}
            className="font-display text-ui-base font-(--merino-weight-title) text-fg"
          >
            {format(date, { month: "long", year: "numeric" })}
          </div>
          <span className="inline-flex size-(--merino-control-h-sm) pointer-coarse:size-(--merino-hit-min)">
            {last ? navButton(1, canGoForward) : null}
          </span>
        </div>
        <table
          role="grid"
          aria-labelledby={titleId}
          data-slot={slotNames?.grid ?? "calendar-grid"}
          onKeyDown={onGridKeyDown}
          className="border-collapse"
        >
          <thead>
            <tr>
              {shownNames.map((name, offset) => (
                <th
                  key={offset}
                  scope="col"
                  abbr={longNames[offset]}
                  className="h-(--merino-control-h-sm) w-(--merino-control-h-md) px-[1.5px] text-ui-sm font-normal whitespace-nowrap text-fg-muted pointer-coarse:w-(--merino-hit-min) font-(family-name:--merino-label-font) [text-transform:var(--merino-label-case)] tracking-(--merino-label-tracking)"
                >
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {calendarMonthWeeks(shown, startOfWeek).map((week, row) => (
              <tr key={row}>
                {week.map((iso, column) => {
                  if (!iso) return <td key={column} />;
                  const disabledDay = unavailable(iso);
                  const filled = iso === value || (marked?.includes(iso) ?? false);
                  const banded = low !== null && high !== null && low !== high;
                  const edgeStart = banded && iso === low;
                  const edgeEnd = banded && iso === high;
                  const inBand = banded && iso >= low && iso <= high;
                  return (
                    <td
                      key={column}
                      role="gridcell"
                      aria-selected={filled || (inBand && !edgeStart && !edgeEnd) || undefined}
                      data-range={inBand ? "" : undefined}
                      data-range-start={edgeStart ? "" : undefined}
                      data-range-end={edgeEnd ? "" : undefined}
                      className={cn(
                        "p-0 text-center",
                        inBand && "bg-accent-subtle first:rounded-s-control last:rounded-e-control",
                        edgeStart && "rounded-s-control",
                        edgeEnd && "rounded-e-control",
                      )}
                    >
                      <button
                        type="button"
                        tabIndex={iso === shownFocus ? 0 : -1}
                        data-slot={slotNames?.day ?? "calendar-day"}
                        data-date={iso}
                        data-today={iso === today ? "" : undefined}
                        data-selected={filled ? "" : undefined}
                        aria-disabled={disabledDay || undefined}
                        aria-current={iso === today ? "date" : undefined}
                        aria-label={format(iso, { dateStyle: "full" })}
                        onClick={() => select(iso)}
                        onPointerEnter={() => onDayPreview?.(iso)}
                        onFocus={() => {
                          setFocusDate(iso);
                          onDayPreview?.(iso);
                        }}
                        className={cn(
                          "relative inline-flex h-(--merino-control-h-md) w-full cursor-pointer items-center justify-center rounded-control border border-(--merino-control-edge) text-ui-base tabular-nums text-fg",
                          "transition-colors duration-(--merino-dur-fast) ease-(--merino-ease-standard)",
                          "hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)",
                          least.day,
                          "data-today:font-(--merino-weight-title) data-today:text-accent-text data-today:after:absolute data-today:after:bottom-[3px] data-today:after:size-1 data-today:after:rounded-full data-today:after:bg-current",
                          // The cell, not the day, says what is chosen: a range's middle days are only banded,
                          // and forced colours paint the band away.
                          "forced-colors:[[aria-selected]_&]:forced-color-adjust-none forced-colors:[[aria-selected]_&]:border-[Highlight]! forced-colors:[[aria-selected]_&]:bg-[Highlight]! forced-colors:[[aria-selected]_&]:text-[HighlightText]! forced-colors:[[aria-selected]_&]:focus-visible:outline-2! forced-colors:[[aria-selected]_&]:focus-visible:-outline-offset-4! forced-colors:[[aria-selected]_&]:focus-visible:outline-[HighlightText]!",
                          "data-selected:bg-accent data-selected:text-accent-fg data-selected:hover:bg-accent-hover data-selected:data-today:text-accent-fg",
                          "aria-disabled:cursor-not-allowed aria-disabled:text-fg-disabled aria-disabled:line-through aria-disabled:hover:bg-transparent",
                        )}
                      >
                        {numbers.format(Number(iso.slice(8)))}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return useRender({
    defaultTagName: "div",
    render,
    ref: ref ? [ref, rootRef] : rootRef,
    props: mergeProps<"div">(
      {
        role: "group",
        "aria-label": ariaLabel ?? labels.calendar,
        "data-slot": "calendar",
        style,
        // One month gives way to its container alone. As a flex item it would otherwise shrink to its least
        // width beside a long text, on a wide screen too.
        className: cn("flex gap-4", count === 1 && "max-w-full shrink-0", className),
        onPointerLeave: () => onDayPreview?.(null),
      } as Record<string, unknown>,
      {
        ...rest,
        children: Array.from({ length: count }, (_, index) =>
          renderMonth(calendarShiftMonth(leftMonth, index), index),
        ),
      },
    ),
  });
}
