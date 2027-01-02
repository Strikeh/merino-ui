"use client";

import {
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
  type Ref,
} from "react";
import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { Field } from "@base-ui/react/field";
import {
  cn,
  lineDirection,
  moveCaretToEdge,
  useControllableState,
  type ControlSize,
  takeOpenerSurface,
} from "@merino-ui/core";

export interface TimeFieldLabels {
  /** Name of the button that opens the list. */
  showTimes: string;
  /** In the list when no time matches the typed text. */
  noMatch: string;
  /** Under the field when the text is no time; the example is 9:30 as the field writes it. */
  notATime: (example: string) => string;
}

const defaultLabels: TimeFieldLabels = {
  showTimes: "Show times",
  noMatch: "No matching time.",
  notATime: (example) => `Enter a time such as ${example}.`,
};

export interface TimeFieldProps extends Omit<
  BaseCombobox.Input.Props,
  "className" | "style" | "ref" | "render" | "children" | "value" | "defaultValue" | "size"
> {
  /** Visible label. Required: a control with no name fails assistive technology. */
  label: ReactNode;
  description?: ReactNode;
  /** Error message. A message marks the field invalid and is linked through aria-describedby. */
  error?: ReactNode;
  invalid?: boolean;
  size?: ControlSize;
  /** Controlled time as 24-hour HH:mm text, or null for none. Pair with onValueChange. */
  value?: string | null;
  defaultValue?: string | null;
  /** Called with HH:mm text, or null when the text is cleared or is not a time. */
  onValueChange?: (value: string | null) => void;
  /** Minutes between the times in the list. Typed times need not sit on a step. */
  step?: number;
  /** BCP 47 tag that decides 12-hour or 24-hour writing and the digits. Defaults to the runtime's. */
  locale?: string;
  /** Forces 12-hour or 24-hour writing instead of following the locale. */
  hourCycle?: 12 | 24;
  /** The words of its own, for another language. Times follow the locale. */
  labels?: Partial<TimeFieldLabels>;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Submits the HH:mm value in a hidden input of this name. */
  name?: string;
  required?: boolean;
  /** Where the list mounts. Pass an element inside a themed subtree to inherit its theme. */
  container?: ComponentProps<typeof BaseCombobox.Portal>["container"];
  className?: string;
  style?: CSSProperties;
  /** The root element. Use inputRef for the text input. */
  ref?: Ref<HTMLDivElement>;
  inputRef?: Ref<HTMLInputElement>;
  /** Renders the root as another element. */
  render?: Field.Root.Props["render"];
}

interface TimeOption {
  /** 24-hour HH:mm. */
  value: string;
  label: string;
}

const pad = (n: number) => String(n).padStart(2, "0");

/** True when the locale writes the hour on a 12-hour clock. */
export function timeFieldUsesTwelveHours(locale?: string): boolean {
  const cycle = new Intl.DateTimeFormat(locale, { hour: "numeric" }).resolvedOptions().hourCycle;
  return cycle === "h11" || cycle === "h12";
}

// One formatter and digit map per locale: building them is the slow part of formatting a list of times.
// The caches are cleared at a small size so a server rendering many caller-supplied locales never grows them without bound.
const CACHE_LIMIT = 32;
const formatters = new Map<string, Intl.DateTimeFormat>();
const digitMaps = new Map<string, Map<string, string>>();
const markerCache = new Map<string, Array<{ marker: string; period: "a" | "p" }>>();

function remember<T>(cache: Map<string, T>, key: string, make: () => T): T {
  const found = cache.get(key);
  if (found !== undefined) return found;
  if (cache.size >= CACHE_LIMIT) cache.clear();
  const made = make();
  cache.set(key, made);
  return made;
}

function formatterFor(locale: string | undefined, use12: boolean): Intl.DateTimeFormat {
  return remember(
    formatters,
    `${locale ?? ""}|${use12}`,
    () =>
      new Intl.DateTimeFormat(locale, {
        hour: use12 ? "numeric" : "2-digit",
        minute: "2-digit",
        hourCycle: use12 ? "h12" : "h23",
        timeZone: "UTC",
      }),
  );
}

/** Writes HH:mm the way the locale and clock style do, such as 09:30 or 9:30 AM. */
export function timeFieldFormat(value: string, locale?: string, twelve?: boolean): string {
  const [hours, minutes] = value.split(":").map(Number);
  const use12 = twelve ?? timeFieldUsesTwelveHours(locale);
  return formatterFor(locale, use12).format(
    new Date(Date.UTC(2000, 0, 1, hours ?? 0, minutes ?? 0)),
  );
}

/** Maps the locale's own digits (such as Arabic-Indic) to 0 to 9, so the text the field writes can be read back. */
function latinDigits(text: string, locale: string | undefined): string {
  const digits = remember(digitMaps, locale ?? "", () => {
    const map = new Map<string, string>();
    const format = new Intl.NumberFormat(locale, { useGrouping: false });
    for (let digit = 0; digit < 10; digit += 1) map.set(format.format(digit), String(digit));
    return map;
  });
  return Array.from(text, (char) => digits.get(char) ?? char).join("");
}

const squash = (text: string) =>
  text
    .replace(/\p{Cf}/gu, "")
    .replace(/[\s\u00a0\u202f]+/g, " ")
    .toLowerCase();

/** The locale's own morning and afternoon markers, such as AM and PM or م. */
function periodMarkers(locale: string | undefined): Array<{ marker: string; period: "a" | "p" }> {
  return remember(markerCache, locale ?? "", () => {
    const format = formatterFor(locale, true);
    const read = (hour: number) =>
      squash(
        format
          .formatToParts(new Date(Date.UTC(2000, 0, 1, hour)))
          .find((part) => part.type === "dayPeriod")?.value ?? "",
      ).trim();
    return [
      { marker: read(9), period: "a" as const },
      { marker: read(15), period: "p" as const },
    ]
      .filter((entry) => entry.marker !== "")
      .sort((a, b) => b.marker.length - a.marker.length);
  });
}

/** Splits typed text into its digits and the morning or afternoon marker: the locale's own, or ASCII a, p, am, pm. */
function splitPeriod(
  text: string,
  locale: string | undefined,
): { body: string; period?: "a" | "p" } {
  const clean = latinDigits(squash(text).trim(), locale);
  for (const { marker, period } of periodMarkers(locale)) {
    if (clean.includes(marker)) return { body: clean.replace(marker, " ").trim(), period };
  }
  const ascii = /(?:^|[\d\s])([ap])\.?\s*m?\.?\s*$/.exec(clean)?.[1] as "a" | "p" | undefined;
  return ascii
    ? { body: clean.replace(/\s*[ap]\.?\s*m?\.?\s*$/, ""), period: ascii }
    : { body: clean };
}

/**
 * Reads typed text as HH:mm. 930 is 09:30, 9.30 and 9h30 too, 1530 is 15:30 and 9:30 pm is 21:30.
 * Without am or pm, 1 to 12 count as morning hours on a 12-hour clock and 13 to 23 are read as 24-hour.
 */
export function timeFieldParse(text: string, locale?: string): string | null {
  const { body, period } = splitPeriod(text, locale);
  if (/[^\d\s:.h]/.test(body) || body.trim() === "") return null;
  let hours: number;
  let minutes: number;
  const separated = /^(\d{1,2})\s*[:.h]\s*(\d{1,2})?$/.exec(body.trim());
  if (separated) {
    hours = Number(separated[1]);
    minutes = separated[2] === undefined ? 0 : Number(separated[2]);
    if (separated[2] !== undefined && separated[2].length === 1) minutes *= 10;
  } else if (/^\d{1,4}$/.test(body.trim())) {
    const digits = body.trim();
    if (digits.length <= 2) {
      hours = Number(digits);
      minutes = 0;
    } else {
      hours = Number(digits.slice(0, digits.length - 2));
      minutes = Number(digits.slice(-2));
    }
  } else {
    return null;
  }
  if (minutes > 59 || hours > 23) return null;
  if (period) {
    if (hours < 1 || hours > 12) return null;
    hours = (hours % 12) + (period === "p" ? 12 : 0);
  }
  return `${pad(hours)}:${pad(minutes)}`;
}

/** Every HH:mm from midnight in whole steps. */
export function timeFieldSteps(step: number): string[] {
  const size = Math.max(1, Math.floor(step));
  const out: string[] = [];
  for (let minute = 0; minute < 24 * 60; minute += size) {
    out.push(`${pad(Math.floor(minute / 60))}:${pad(minute % 60)}`);
  }
  return out;
}

const sizeClass: Record<ControlSize, string> = {
  sm: "h-(--merino-control-h-sm) ps-(--merino-control-px-sm)",
  md: "h-(--merino-control-h-md) ps-(--merino-control-px-md)",
  lg: "h-(--merino-control-h-lg) ps-(--merino-control-px-lg)",
};

export function TimeField({
  label,
  description,
  error,
  invalid,
  size = "md",
  value: valueProp,
  defaultValue,
  onValueChange,
  step = 15,
  locale,
  hourCycle,
  labels: labelsProp,
  open,
  defaultOpen,
  onOpenChange,
  name,
  required,
  disabled,
  container,
  className,
  style,
  ref,
  inputRef,
  render,
  form,
  onBlur,
  onKeyDown,
  ...inputProps
}: TimeFieldProps) {
  const labels = { ...defaultLabels, ...labelsProp };
  const twelve = hourCycle ? hourCycle === 12 : timeFieldUsesTwelveHours(locale);
  const write = (hhmm: string) => timeFieldFormat(hhmm, locale, twelve);
  const [value, setValue] = useControllableState<string | null>({
    value: valueProp,
    defaultValue: defaultValue ?? null,
    onChange: onValueChange,
  });
  // The text is a draft only while a person is editing it; otherwise it is derived, so a new locale or clock rewrites it.
  const [draft, setDraft] = useState<{ text: string; locale: string | undefined } | null>(null);
  const [typedError, setTypedError] = useState<string | null>(null);
  const [seenValue, setSeenValue] = useState(value);
  if (seenValue !== value) {
    setSeenValue(value);
    setDraft(null);
    setTypedError(null);
  }
  const text = draft?.text ?? (value ? write(value) : "");

  const triggerId = useId();
  const controlRef = useRef<HTMLDivElement>(null);
  const stepOptions = useMemo<TimeOption[]>(
    () =>
      timeFieldSteps(step).map((time) => ({
        value: time,
        label: timeFieldFormat(time, locale, twelve),
      })),
    [step, locale, twelve],
  );
  const options = useMemo<TimeOption[]>(() => {
    if (!value || stepOptions.some((option) => option.value === value)) return stepOptions;
    return [...stepOptions, { value, label: timeFieldFormat(value, locale, twelve) }].sort(
      (a, b) => (a.value < b.value ? -1 : 1),
    );
  }, [stepOptions, value, locale, twelve]);
  const selected = value ? (options.find((option) => option.value === value) ?? null) : null;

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
    const parsed = timeFieldParse(draft.text, draft.locale);
    if (!parsed) {
      setTypedError(labels.notATime(write("09:30")));
      emit(null);
      return;
    }
    setTypedError(null);
    setDraft(null);
    emit(parsed);
  };

  // English keeps its full stop last on a right-to-left page; Hebrew and Arabic follow the page.
  const shownError =
    error ?? (typedError ? <span dir={lineDirection(typedError)}>{typedError}</span> : null);
  const isInvalid =
    invalid || (shownError !== undefined && shownError !== null && shownError !== false);

  // Typed digits match the start of a time as written: 930 finds 9:30, 21 finds 21:00 to 21:45 but not 2:15.
  const matches = (item: TimeOption, query: string) => {
    if (selected && query === selected.label) return true;
    const parsingLocale = draft && draft.text.trim() !== "" ? draft.locale : locale;
    const { body, period } = splitPeriod(query, parsingLocale);
    const [hours = 0, minutes = 0] = item.value.split(":").map(Number);
    if (period === "p" && hours < 12) return false;
    if (period === "a" && hours >= 12) return false;
    const typed = body.replace(/\D/g, "");
    if (typed === "") return true;
    // An explicit am or pm reads the hour on a 12-hour clock, whatever clock the list is written on.
    const shown = twelve || period ? hours % 12 || 12 : hours;
    const mm = pad(minutes);
    // With an explicit am or pm only the 12-hour reading counts, as in the parser.
    const candidates = period ? [shown] : [hours, shown];
    // A separator ends the hour: 1:3 means 01:3x, never 13:00.
    const split = /^(\d{1,2})\s*[:.h]\s*(\d{0,2})$/.exec(body.trim());
    if (split) return candidates.includes(Number(split[1])) && mm.startsWith(split[2] ?? "");
    return candidates.some(
      (hour) =>
        `${pad(hour)}${mm}`.startsWith(typed) ||
        (typed.length >= 3 && `${hour}${mm}`.startsWith(typed)) ||
        (typed.length <= 2 && String(hour).startsWith(typed)),
    );
  };

  return (
    <Field.Root
      ref={ref}
      render={render}
      data-slot="time-field"
      data-size={size}
      data-state={isInvalid ? "invalid" : "default"}
      name={name}
      disabled={disabled}
      invalid={isInvalid || undefined}
      style={style}
      className={cn("flex w-full flex-col gap-1.5", className)}
    >
      <Field.Label
        data-slot="time-field-label"
        className="text-(length:--merino-label-size) font-(--merino-label-weight) text-fg data-disabled:text-fg-disabled font-(family-name:--merino-label-font) [text-transform:var(--merino-label-case)] tracking-(--merino-label-tracking)"
      >
        {label}
      </Field.Label>
      <BaseCombobox.Root
        items={options}
        value={selected}
        onValueChange={(next: TimeOption | null) => {
          setTypedError(null);
          setDraft(null);
          emit(next?.value ?? null);
        }}
        inputValue={text}
        onInputValueChange={(next: string, details) => {
          if (details.reason === "input-change")
            setDraft({
              text: next,
              // Text typed after a blank starts a new draft in the current locale.
              locale: draft && draft.text.trim() !== "" ? draft.locale : locale,
            });
        }}
        filter={matches}
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange ? (next: boolean) => onOpenChange(next) : undefined}
        itemToStringLabel={(item: TimeOption) => item.label}
        itemToStringValue={(item: TimeOption) => item.value}
        modal
        name={name}
        form={form}
        required={required}
        disabled={disabled}
      >
        <div
          ref={controlRef}
          data-slot="time-field-control"
          className={cn(
            "relative flex w-full items-center rounded-control border border-(--merino-field-border) bg-(--merino-field-bg) shadow-(--merino-field-shadow)",
            "transition-[border-color,box-shadow,background-color] duration-(--merino-dur-fast) ease-(--merino-ease-standard)",
            "hover:[--merino-field-border:var(--merino-border-control)] has-[[data-invalid]]:border-(--merino-danger-mark,var(--merino-danger)) has-[[data-disabled]]:border-(--merino-control-edge) has-[[data-disabled]]:bg-fill has-[[data-disabled]]:shadow-none",
            "has-[:focus-visible]:border-ring has-[:focus-visible]:shadow-(--merino-focus-ring-field)",
          )}
        >
          <BaseCombobox.Input
            ref={inputRef}
            data-slot="time-field-input"
            data-size={size}
            onBlur={(event) => {
              onBlur?.(event);
              commitText();
            }}
            onKeyDown={(event) => {
              onKeyDown?.(event);
              moveCaretToEdge(event);
              if (event.key !== "Enter") return;
              // Base UI would otherwise click a highlighted option on the same key.
              if (event.defaultPrevented || event.nativeEvent.isComposing) {
                event.preventBaseUIHandler();
                return;
              }
              if (draft === null) return;
              // An option the person moved to with the arrow keys is chosen by the list; typed text is read here.
              if (event.currentTarget.getAttribute("aria-activedescendant")) return;
              event.preventDefault();
              commitText();
            }}
            className={cn(
              // w-full, or the width a browser gives an input keeps the field from narrowing with its column.
              "h-full w-full min-w-0 flex-1 bg-transparent pe-1 text-(length:--merino-field-font-size) text-fg tabular-nums outline-none focus-visible:shadow-none! placeholder:text-fg-muted",
              "data-disabled:cursor-not-allowed data-disabled:text-fg-disabled",
              "pointer-coarse:min-h-(--merino-hit-min)",
              sizeClass[size],
            )}
            placeholder={twelve ? "9:30 AM" : "09:30"}
            {...inputProps}
          />
          <BaseCombobox.Trigger
            id={triggerId}
            data-slot="time-field-trigger"
            aria-labelledby={triggerId}
            aria-label={labels.showTimes}
            className="me-1 inline-flex size-(--merino-control-h-sm) shrink-0 cursor-pointer items-center justify-center rounded-button border border-(--merino-control-edge) text-fg-muted hover:text-fg data-disabled:cursor-not-allowed data-disabled:text-fg-disabled pointer-coarse:size-(--merino-hit-min)"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              className="size-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="8" cy="8" r="5.75" />
              <path d="M8 4.75V8l2.25 1.5" />
            </svg>
          </BaseCombobox.Trigger>
        </div>
        <BaseCombobox.Portal container={container}>
          <BaseCombobox.Positioner
            ref={(popup) => takeOpenerSurface(popup, controlRef)}
            sideOffset={6}
            anchor={controlRef}
            className="z-50 outline-none"
          >
            <BaseCombobox.Popup
              data-slot="time-field-popup"
              className={cn(
                "max-h-(--available-height) w-(--anchor-width) origin-(--transform-origin) overflow-y-auto rounded-menu border border-(--merino-control-edge) bg-sheet p-1 text-fg shadow-ui-float outline-none",
                "[transition:opacity_var(--merino-enter-fade)_var(--merino-ease-enter),scale_var(--merino-spring-enter)]",
                "data-starting-style:scale-(--merino-enter-scale) data-starting-style:opacity-0",
                "data-ending-style:scale-(--merino-exit-scale) data-ending-style:opacity-0",
                "data-ending-style:[transition:opacity_var(--merino-exit-fade)_var(--merino-ease-exit),scale_var(--merino-exit-fade)_var(--merino-ease-exit)]",
              )}
            >
              <BaseCombobox.Empty
                data-slot="time-field-empty"
                className="px-3 py-2 text-ui-sm text-fg-muted empty:hidden"
              >
                <span dir={lineDirection(labels.noMatch)}>{labels.noMatch}</span>
              </BaseCombobox.Empty>
              <BaseCombobox.List data-slot="time-field-list" className="outline-none">
                {(item: TimeOption) => (
                  <BaseCombobox.Item
                    key={item.value}
                    value={item}
                    data-slot="time-field-item"
                    className={cn(
                      "grid cursor-default grid-cols-[1rem_1fr] items-center gap-2 rounded-menu-item py-2 pe-3 ps-2 text-ui-base text-fg tabular-nums outline-none select-none",
                      "data-highlighted:bg-fill data-highlighted:hover:bg-(--merino-menu-item-hover) forced-colors:data-highlighted:outline-2 forced-colors:data-highlighted:outline-solid forced-colors:data-highlighted:-outline-offset-2 forced-colors:data-highlighted:outline-[Highlight]",
                      "pointer-coarse:min-h-(--merino-hit-min)",
                    )}
                  >
                    <BaseCombobox.ItemIndicator className="col-start-1 text-accent-text">
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 16 16"
                        className="size-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.75"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="m3.5 8.5 3 3 6-7" />
                      </svg>
                    </BaseCombobox.ItemIndicator>
                    <span className="col-start-2">{item.label}</span>
                  </BaseCombobox.Item>
                )}
              </BaseCombobox.List>
            </BaseCombobox.Popup>
          </BaseCombobox.Positioner>
        </BaseCombobox.Portal>
      </BaseCombobox.Root>
      {description ? (
        <Field.Description data-slot="time-field-description" className="text-ui-sm text-fg-muted">
          {description}
        </Field.Description>
      ) : null}
      <Field.Error
        match={isInvalid ? true : undefined}
        data-slot="time-field-error"
        className="text-ui-sm text-danger-text transition-opacity duration-(--merino-enter-fade) ease-(--merino-ease-enter) data-starting-style:opacity-0"
      >
        {shownError}
      </Field.Error>
    </Field.Root>
  );
}
