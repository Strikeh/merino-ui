"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
  type Ref,
} from "react";
import { Field } from "@base-ui/react/field";
import { Popover as BasePopover } from "@base-ui/react/popover";
import {
  cn,
  lineDirection,
  useControllableState,
  type ControlSize,
  takeOpenerSurface,
} from "@merino-ui/core";
import {
  Calendar,
  calendarFormat,
  calendarIsUnavailable,
  calendarParseIso,
  calendarToIso,
  calendarTodayIso,
  type CalendarLabels,
} from "../calendar/calendar";

export interface DatePickerQuickPick {
  label: string;
  /** An ISO date, or a function of today's ISO date. */
  date: string | ((today: string) => string);
}

export interface DatePickerLabels extends CalendarLabels {
  /** Name of the button that opens the calendar. */
  openCalendar: string;
  /** Name of the open calendar's panel. */
  chooseDate: string;
  /** Names the chips as a group. */
  quickPicks: string;
  /** Under the field when the text is no date; the example is today as the field writes it. */
  notADate: (example: string) => string;
  /** Under the field when the typed date cannot be chosen. */
  unavailable: string;
}

const defaultLabels: Omit<DatePickerLabels, keyof CalendarLabels> = {
  openCalendar: "Choose date",
  chooseDate: "Choose a date",
  quickPicks: "Quick picks",
  notADate: (example) => `Enter a date such as ${example}.`,
  unavailable: "That date is not available.",
};

export interface DatePickerProps {
  /** Visible label. Required: a field with no name fails assistive technology. */
  label: ReactNode;
  description?: ReactNode;
  /** Error message. A message marks the field invalid and is linked through aria-describedby. */
  error?: ReactNode;
  invalid?: boolean;
  size?: ControlSize;
  /** Controlled date, an ISO string (YYYY-MM-DD), or null for none. */
  value?: string | null;
  defaultValue?: string | null;
  /** Called with the ISO date, or null when the text is cleared or is not a usable date. */
  onValueChange?: (value: string | null) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** BCP 47 tag for the written date, month names, weekdays and the first day of the week. Defaults to the runtime's. */
  locale?: string;
  /** First day of the week, 0 Sunday to 6 Saturday. Used only where the runtime has no week data for the locale. */
  weekStartsOn?: number;
  /** Earliest ISO date that can be chosen. */
  min?: string;
  /** Latest ISO date that can be chosen. */
  max?: string;
  /** Marks single days as unavailable. */
  isDateDisabled?: (iso: string) => boolean;
  /** Chips above the calendar that choose a date in one press, such as Today or Next Monday. */
  quickPicks?: ReadonlyArray<DatePickerQuickPick>;
  /** Today as an ISO date. Defaults to the machine's date; pass it for server rendering and tests. */
  today?: string;
  /** Text shown while the field is empty. Defaults to the locale's pattern, such as dd/mm/yyyy. */
  placeholder?: string;
  /** The words of its own and its calendar's, for another language. Dates follow the locale. */
  labels?: Partial<DatePickerLabels>;
  /** Submits the ISO date in a hidden input of this name. */
  name?: string;
  required?: boolean;
  disabled?: boolean;
  /** Where the popover mounts. Pass an element inside a themed subtree to inherit its theme. */
  container?: ComponentProps<typeof BasePopover.Portal>["container"];
  className?: string;
  style?: CSSProperties;
  /** The root element. Use inputRef for the text input. */
  ref?: Ref<HTMLDivElement>;
  inputRef?: Ref<HTMLInputElement>;
  /** Renders the root as another element. */
  render?: Field.Root.Props["render"];
  /** Other attributes go to the text input. */
  [attribute: `data-${string}`]: string | undefined;
  "aria-label"?: string;
  id?: string;
}

/** The order in which a locale writes day, month and year, read from Intl rather than a table. */
export function datePickerOrder(locale: string | undefined): Array<"day" | "month" | "year"> {
  const parts = new Intl.DateTimeFormat(locale, {
    calendar: "gregory",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  }).formatToParts(new Date(Date.UTC(2006, 10, 22)));
  const order = parts
    .map((part) => part.type)
    .filter(
      (type): type is "day" | "month" | "year" =>
        type === "day" || type === "month" || type === "year",
    );
  return order.length === 3 ? order : ["day", "month", "year"];
}

/** Maps the locale's own digits (such as Arabic-Indic) to 0 to 9, so the text the field writes can be read back. */
function latinDigits(text: string, locale: string | undefined): string {
  const format = new Intl.NumberFormat(locale, { useGrouping: false });
  const map = new Map<string, string>();
  for (let digit = 0; digit < 10; digit += 1) map.set(format.format(digit), String(digit));
  return Array.from(text, (char) => map.get(char) ?? char).join("");
}

/** Reads a typed date in the locale's order. 21/12/2026, 21-12-26, 21122026 and 2026-12-21 all work; anything else gives null. */
export function datePickerParse(text: string, locale?: string): string | null {
  const clean = latinDigits(text.replace(/\p{Cf}/gu, "").trim(), locale);
  if (!clean) return null;
  let groups = clean.match(/\d+/g) ?? [];
  if (/[^\d\s./-]/.test(clean)) return null;
  const order = datePickerOrder(locale);
  if (groups.length === 1 && groups[0]?.length === 8) {
    const digits = groups[0];
    const first = order[0] === "year" ? 4 : 2;
    const second = order[1] === "year" ? 4 : 2;
    groups = [
      digits.slice(0, first),
      digits.slice(first, first + second),
      digits.slice(first + second),
    ];
  }
  if (groups.length !== 3) return null;
  let parts: Record<"day" | "month" | "year", string>;
  if (groups[0]?.length === 4) {
    parts = { year: groups[0], month: groups[1] ?? "", day: groups[2] ?? "" };
  } else {
    parts = { day: "", month: "", year: "" };
    order.forEach((type, index) => {
      parts[type] = groups[index] ?? "";
    });
  }
  if (parts.year.length === 3 || parts.year.length > 4) return null;
  const year = parts.year.length === 2 ? 2000 + Number(parts.year) : Number(parts.year);
  const iso = calendarToIso(year, Number(parts.month) - 1, Number(parts.day));
  return calendarParseIso(iso) && Number(parts.month) >= 1 && Number(parts.month) <= 12
    ? iso
    : null;
}

/** How the field writes a date: numeric day, month and year in the locale's order. */
export function datePickerFormat(iso: string, locale?: string): string {
  return calendarFormat(locale, iso, { day: "2-digit", month: "2-digit", year: "numeric" });
}

/** The locale's pattern as lower-case words, such as dd/mm/yyyy. */
function pattern(locale: string | undefined): string {
  const parts = new Intl.DateTimeFormat(locale, {
    calendar: "gregory",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  }).formatToParts(new Date(Date.UTC(2006, 10, 22)));
  return parts
    .map((part) =>
      part.type === "day"
        ? "dd"
        : part.type === "month"
          ? "mm"
          : part.type === "year"
            ? "yyyy"
            : part.value,
    )
    .join("");
}

const sizeClass: Record<ControlSize, string> = {
  sm: "h-(--merino-control-h-sm) ps-(--merino-control-px-sm)",
  md: "h-(--merino-control-h-md) ps-(--merino-control-px-md)",
  lg: "h-(--merino-control-h-lg) ps-(--merino-control-px-lg)",
};

const icon = {
  "aria-hidden": true,
  viewBox: "0 0 16 16",
  className: "size-4",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

export function DatePicker({
  label,
  description,
  error,
  invalid,
  size = "md",
  value: valueProp,
  defaultValue,
  onValueChange,
  open: openProp,
  defaultOpen,
  onOpenChange,
  locale,
  weekStartsOn,
  min,
  max,
  isDateDisabled,
  quickPicks,
  today: todayProp,
  placeholder,
  labels: labelsProp,
  name,
  required,
  disabled,
  container,
  className,
  style,
  ref,
  inputRef,
  render,
  ...inputProps
}: DatePickerProps) {
  const [value, setValue] = useControllableState<string | null>({
    value: valueProp,
    defaultValue: defaultValue ?? null,
    onChange: onValueChange,
  });
  const [isOpen, setOpen] = useControllableState<boolean>({
    value: openProp,
    defaultValue: defaultOpen ?? false,
    onChange: onOpenChange,
  });
  const [clock] = useState(() => calendarTodayIso());
  const today = todayProp ?? clock;
  const labels = { ...defaultLabels, ...labelsProp };
  // The text is a draft only while a person is editing it; otherwise it is derived, so a new locale rewrites it.
  // A draft is read in the locale it was typed in, so changing the locale never moves a half-typed date.
  const [draft, setDraft] = useState<{ text: string; locale: string | undefined } | null>(null);
  const [typedError, setTypedError] = useState<string | null>(null);
  const [seenValue, setSeenValue] = useState(value);
  if (seenValue !== value) {
    setSeenValue(value);
    setDraft(null);
    setTypedError(null);
  }
  const shownText = draft?.text ?? (value ? datePickerFormat(value, locale) : "");

  const controlRef = useRef<HTMLDivElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const triggerId = useId();
  const unavailable = (iso: string) => calendarIsUnavailable(iso, { min, max, isDateDisabled });

  // Marking the value as seen first keeps the text and the error the person just made from being rewritten as an outside change.
  const emit = (next: string | null) => {
    setSeenValue(next);
    setValue(next);
  };

  const commitText = () => {
    if (draft === null) return;
    if (draft.text.trim() === "") {
      setTypedError(null);
      setDraft(null);
      emit(null);
      return;
    }
    const iso = datePickerParse(draft.text, draft.locale);
    if (!iso) {
      setTypedError(labels.notADate(datePickerFormat(today, locale)));
      emit(null);
      return;
    }
    if (unavailable(iso)) {
      setTypedError(labels.unavailable);
      emit(null);
      return;
    }
    setTypedError(null);
    setDraft(null);
    emit(iso);
  };

  const choose = (iso: string) => {
    setTypedError(null);
    setDraft(null);
    emit(iso);
    setOpen(false);
  };

  // English keeps its full stop last on a right-to-left page; Hebrew and Arabic follow the page.
  const shownError =
    error ?? (typedError ? <span dir={lineDirection(typedError)}>{typedError}</span> : null);
  // A typed date that is not usable must block a native form submit, whatever the required attribute says.
  useEffect(() => {
    controlRef.current?.querySelector("input")?.setCustomValidity(typedError ?? "");
  }, [typedError]);
  const isInvalid =
    invalid || (shownError !== undefined && shownError !== null && shownError !== false);
  const picks = (quickPicks ?? []).map((pick) => ({
    label: pick.label,
    iso: typeof pick.date === "function" ? pick.date(today) : pick.date,
  }));

  return (
    <Field.Root
      ref={ref}
      render={render}
      data-slot="date-picker"
      data-size={size}
      data-state={isInvalid ? "invalid" : "default"}
      disabled={disabled}
      invalid={isInvalid || undefined}
      style={style}
      className={cn("flex w-full flex-col gap-1.5", className)}
    >
      <Field.Label
        data-slot="date-picker-label"
        className="text-(length:--merino-label-size) font-(--merino-label-weight) text-fg data-disabled:text-fg-disabled font-(family-name:--merino-label-font) [text-transform:var(--merino-label-case)] tracking-(--merino-label-tracking)"
      >
        {label}
      </Field.Label>
      <BasePopover.Root
        open={isOpen && !disabled}
        onOpenChange={(next) => {
          setOpen(next);
        }}
      >
        <div
          ref={controlRef}
          data-slot="date-picker-control"
          className={cn(
            "relative flex w-full items-center rounded-control border border-(--merino-field-border) bg-(--merino-field-bg) shadow-(--merino-field-shadow)",
            "transition-[border-color,box-shadow,background-color] duration-(--merino-dur-fast) ease-(--merino-ease-standard)",
            "hover:[--merino-field-border:var(--merino-border-control)] has-[[data-invalid]]:border-(--merino-danger-mark,var(--merino-danger)) has-[[data-disabled]]:border-(--merino-control-edge) has-[[data-disabled]]:bg-fill has-[[data-disabled]]:shadow-none",
            "has-[:focus-visible]:border-ring has-[:focus-visible]:shadow-(--merino-focus-ring-field)",
          )}
        >
          <Field.Control
            ref={inputRef}
            data-slot="date-picker-input"
            data-size={size}
            value={shownText}
            onValueChange={(next) =>
              setDraft({
                text: next,
                // Text typed after a blank starts a new draft in the current locale.
                locale: draft && draft.text.trim() !== "" ? draft.locale : locale,
              })
            }
            onBlur={commitText}
            onKeyDown={(event) => {
              if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
              if (
                draft === null ||
                draft.text === (value ? datePickerFormat(value, draft.locale) : "")
              )
                return;
              event.preventDefault();
              commitText();
            }}
            required={required}
            autoComplete="off"
            placeholder={placeholder ?? pattern(locale)}
            className={cn(
              // w-full, or the width a browser gives an input keeps the field from narrowing with its column.
              "h-full w-full min-w-0 flex-1 bg-transparent pe-1 text-(length:--merino-field-font-size) text-fg tabular-nums outline-none focus-visible:shadow-none! placeholder:text-fg-muted",
              "data-disabled:cursor-not-allowed data-disabled:text-fg-disabled",
              "pointer-coarse:min-h-(--merino-hit-min)",
              sizeClass[size],
            )}
            {...inputProps}
          />
          <BasePopover.Trigger
            id={triggerId}
            disabled={disabled}
            data-slot="date-picker-trigger"
            aria-label={labels.openCalendar}
            className="me-1 inline-flex size-(--merino-control-h-sm) shrink-0 cursor-pointer items-center justify-center rounded-button border border-(--merino-control-edge) text-fg-muted hover:text-fg disabled:cursor-not-allowed disabled:text-fg-disabled pointer-coarse:size-(--merino-hit-min)"
          >
            <svg {...icon}>
              <rect x="2.5" y="3.5" width="11" height="10" rx="1.75" />
              <path d="M2.5 6.5h11M5.5 2v3M10.5 2v3" />
            </svg>
          </BasePopover.Trigger>
        </div>
        <BasePopover.Portal container={container}>
          <BasePopover.Positioner
            ref={(popup) => takeOpenerSurface(popup, controlRef)}
            sideOffset={6}
            align="start"
            anchor={controlRef}
            collisionPadding={8}
            className="z-50"
          >
            <BasePopover.Popup
              ref={popupRef}
              data-slot="date-picker-popup"
              initialFocus={() =>
                popupRef.current?.querySelector<HTMLElement>("[data-date][tabindex='0']") ?? true
              }
              className={cn(
                "flex max-h-(--available-height) max-w-[calc(100vw-1rem)] origin-(--transform-origin) flex-col gap-3 overflow-auto rounded-overlay border border-(--merino-control-edge) bg-sheet p-3 text-ui-base text-fg shadow-(--merino-dialog-shadow) outline-none",
                "[transition:opacity_var(--merino-enter-fade)_var(--merino-ease-enter),scale_var(--merino-spring-enter)]",
                "data-starting-style:scale-(--merino-enter-scale) data-starting-style:opacity-0",
                "data-ending-style:scale-(--merino-exit-scale) data-ending-style:opacity-0",
                "data-ending-style:[transition:opacity_var(--merino-exit-fade)_var(--merino-ease-exit),scale_var(--merino-exit-fade)_var(--merino-ease-exit)]",
              )}
            >
              <BasePopover.Title className="sr-only">{labels.chooseDate}</BasePopover.Title>
              {picks.length > 0 ? (
                <ul
                  data-slot="date-picker-quick-picks"
                  aria-label={labels.quickPicks}
                  className="m-0 flex list-none flex-wrap gap-1.5 border-b border-hairline p-0 pb-3"
                >
                  {picks.map((pick) => (
                    <li key={pick.label}>
                      <button
                        type="button"
                        data-slot="date-picker-chip"
                        aria-pressed={value === pick.iso}
                        aria-disabled={unavailable(pick.iso) || undefined}
                        onClick={() => {
                          if (!unavailable(pick.iso)) choose(pick.iso);
                        }}
                        className="inline-flex h-(--merino-control-h-sm) cursor-pointer items-center rounded-full border border-(--merino-control-edge) bg-fill px-3 text-ui-sm text-fg transition-colors duration-(--merino-dur-fast) ease-(--merino-ease-standard) hover:bg-fill-hover aria-disabled:cursor-not-allowed aria-disabled:text-fg-disabled aria-disabled:hover:bg-transparent aria-pressed:bg-accent-subtle aria-pressed:text-accent-text forced-colors:aria-pressed:forced-color-adjust-none forced-colors:aria-pressed:border-[Highlight]! forced-colors:aria-pressed:bg-[Highlight]! forced-colors:aria-pressed:text-[HighlightText]! forced-colors:aria-pressed:focus-visible:outline-2! forced-colors:aria-pressed:focus-visible:-outline-offset-4! forced-colors:aria-pressed:focus-visible:outline-[HighlightText]! pointer-coarse:min-h-(--merino-hit-min)"
                      >
                        {pick.label}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
              <Calendar
                value={value}
                onDayActivate={choose}
                defaultFocusedDate={value ?? today}
                locale={locale}
                weekStartsOn={weekStartsOn}
                min={min}
                max={max}
                isDateDisabled={isDateDisabled}
                today={today}
                labels={labelsProp}
              />
            </BasePopover.Popup>
          </BasePopover.Positioner>
        </BasePopover.Portal>
      </BasePopover.Root>
      {name ? <input type="hidden" name={name} value={value ?? ""} disabled={disabled} /> : null}
      {description ? (
        <Field.Description data-slot="date-picker-description" className="text-ui-sm text-fg-muted">
          {description}
        </Field.Description>
      ) : null}
      <Field.Error
        match={isInvalid ? true : undefined}
        data-slot="date-picker-error"
        className="text-ui-sm text-danger-text transition-opacity duration-(--merino-enter-fade) ease-(--merino-ease-enter) data-starting-style:opacity-0"
      >
        {shownError}
      </Field.Error>
    </Field.Root>
  );
}
