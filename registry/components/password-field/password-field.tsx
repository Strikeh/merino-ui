"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type InputHTMLAttributes,
  type ReactNode,
  type Ref,
} from "react";
import { useDirection } from "@base-ui/react/direction-provider";
import { Field } from "@base-ui/react/field";
import { Meter } from "@base-ui/react/meter";
// Base UI 1.10 ships the password field as a preview, under this name.
import { PasswordFieldPreview as BasePasswordField } from "@base-ui/react/password-field";
import {
  cn,
  lineDirection,
  useControllableState,
  tokenMs,
  useElementDirection,
  useErrorNudge,
  type ControlSize,
} from "@merino-ui/core";
import { Button } from "../button/button";
import { CopyButton } from "../copy-button/copy-button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  type TooltipContentProps,
} from "../tooltip/tooltip";
import {
  createPasswordRules,
  estimateStrength,
  generatePassword,
  type CharacterKind,
  type EstimateStrengthOptions,
  type PasswordRule,
  type PasswordRuleLabels,
  type StrengthHint,
  type StrengthLevel,
  type StrengthResult,
} from "./password-strength";

export {
  createPasswordRules,
  defaultPasswordRules,
  estimateStrength,
  generatePassword,
} from "./password-strength";
export type {
  CharacterKind,
  CreatePasswordRulesOptions,
  EstimateStrengthOptions,
  GeneratePasswordOptions,
  PasswordRule,
  PasswordRuleLabels,
  StrengthHint,
  StrengthLevel,
  StrengthResult,
} from "./password-strength";

/** Every string the field writes itself, for translation. */
export interface PasswordFieldMessages {
  /** The toggle's name. It stays the same while pressed: aria-pressed says whether it is on. */
  show: string;
  /** The toggle's tooltip while the password shows, so the action reads as hiding. */
  hide: string;
  copy: string;
  copied: string;
  copyFailed: string;
  suggest: string;
  /** Said in the polite status after Suggest one fills the field. */
  suggested: string;
  /** Said when no suggestion fits the input's maxLength; the value is left as it was. */
  noSuggestion: string;
  /** The meter's name. */
  strength: string;
  /** The word for each level, from empty to Strong. Empty shows no word. */
  levels: Record<StrengthLevel, string>;
  /** Hidden after each rule, read with its label. */
  met: string;
  notMet: string;
  /** The default rules, where rules is true. Defaults to English words such as "A number". */
  rules: PasswordRuleLabels;
  /** The polite status once typing stops. */
  status: (word: string, met: number, total: number) => string;
  /** Character kinds the "add" hint names. */
  kinds: Record<CharacterKind, string>;
  /** Turns the score's next step into words. Numbers in the result roll with the number-tick recipe. */
  hint: (hint: StrengthHint, words: Pick<PasswordFieldMessages, "levels" | "kinds">) => string;
}

function plural(count: number, one: string, other: string): string {
  return `${count} ${count === 1 ? one : other}`;
}

function orList(items: string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} or ${items[items.length - 1]}`;
}

const countWords: Record<number, string> = { 2: "two", 3: "three" };

export const defaultPasswordFieldMessages: PasswordFieldMessages = {
  show: "Show password",
  hide: "Hide password",
  copy: "Copy password",
  copied: "Copied",
  copyFailed: "Could not copy",
  suggest: "Suggest one",
  suggested: "Suggested password filled in and shown",
  noSuggestion: "No suggestion fits this field's length limit",
  strength: "Password strength",
  levels: {
    empty: "",
    "too-short": "Too short",
    weak: "Weak",
    fair: "Fair",
    good: "Good",
    strong: "Strong",
  },
  met: "met",
  notMet: "not met",
  rules: {},
  status: (word, met, total) => {
    const rules = total > 0 ? `${met} of ${total} rules met.` : "";
    return [word ? `${word}.` : "", rules].filter(Boolean).join(" ");
  },
  kinds: {
    lowercase: "a lowercase letter",
    capital: "a capital",
    number: "a number",
    symbol: "a symbol",
  },
  hint: (hint, { levels, kinds }) => {
    switch (hint.kind) {
      case "start":
        return `Use ${hint.minLength} characters or more.`;
      case "more":
        return `${plural(hint.count, "more character", "more characters")}`;
      case "avoid-word":
        return "Avoid common words like password";
      case "avoid-run":
        return "Avoid runs like 1234 or abcd";
      case "avoid-repeat":
        return "Avoid repeating one character";
      case "avoid-context":
        return "Avoid your name or this site's name";
      case "mix":
        return "Mix in capitals, numbers or symbols";
      case "length":
        return `${plural(hint.count, "more character", "more characters")} for ${levels[hint.next]}`;
      case "add": {
        const list = orList(hint.kinds.map((k) => kinds[k]));
        const lead = hint.count === 1 ? "" : `${countWords[hint.count] ?? hint.count} of `;
        return `Add ${lead}${list} for ${levels[hint.next]}`;
      }
    }
  },
};

export interface PasswordStrengthChange {
  /** 0 for empty and too short, then 1 Weak to 4 Strong. */
  level: StrengthResult["score"];
  /** The level's word from messages. */
  word: string;
  /** Rules met, and rules in all. */
  met: number;
  total: number;
}

export interface PasswordFieldProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  | "size"
  | "className"
  | "style"
  | "value"
  | "defaultValue"
  | "onChange"
  | "ref"
  | "type"
  | "minLength"
> {
  /** Visible label. Required: a field with no name fails assistive technology. */
  label: ReactNode;
  /** Help text under the field, linked to it with aria-describedby. */
  description?: ReactNode;
  /** Error message. It marks the field invalid and nudges the field once when it appears. */
  error?: ReactNode;
  /** Marks the field invalid without a message. */
  invalid?: boolean;
  size?: ControlSize;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Whether the password shows as plain text. */
  revealed?: boolean;
  defaultRevealed?: boolean;
  onRevealedChange?: (revealed: boolean) => void;
  /** The rule list: true for the default rules at minLength, or your own rows. Off by default. */
  rules?: boolean | readonly PasswordRule[];
  /** Characters the default rules and the score ask for. Defaults to 12. */
  minLength?: number;
  /** Draws the strength meter and its next-step hint. */
  strength?: boolean;
  /** Words this person's password should not hold, such as their name; each costs a strength step. */
  context?: readonly string[];
  /** Another checker in place of estimateStrength, such as one with a real dictionary. */
  score?: (value: string, options: Required<EstimateStrengthOptions>) => StrengthResult;
  /** Called when the level or the rules met change, so a form can gate its Save button. */
  onStrengthChange?: (change: PasswordStrengthChange) => void;
  /** Adds Suggest one: true for four words and a number, or a function that returns a password. */
  suggest?: boolean | (() => string);
  /** Every string the field writes itself. */
  messages?: Partial<PasswordFieldMessages>;
  /** Where the tooltips mount. Pass an element inside a themed subtree to inherit its theme. */
  container?: TooltipContentProps["container"];
  className?: string;
  style?: CSSProperties;
  /** The root element. Use inputRef for the input. */
  ref?: Ref<HTMLDivElement>;
  inputRef?: Ref<HTMLInputElement>;
  /** Renders the root as another element. */
  render?: Field.Root.Props["render"];
}

const STATUS_DELAY_MS = 700;

const sizeClass: Record<ControlSize, string> = {
  sm: "h-(--merino-control-h-sm) [--pw-start:var(--merino-control-px-sm)]",
  md: "h-(--merino-control-h-md) [--pw-start:var(--merino-control-px-md)]",
  lg: "h-(--merino-control-h-lg) [--pw-start:var(--merino-control-px-lg)]",
};

// The end buttons sit inside the field, 3 px in from its edge, so they stay square at every size.
// The small field's buttons keep WCAG 2.2's 24 px minimum target, leaving 2 px above and below.
const endButtonClass: Record<ControlSize, string> = {
  sm: "size-[max(24px,calc(var(--merino-control-h-sm)-6px))]",
  md: "size-[calc(var(--merino-control-h-md)-6px)]",
  lg: "size-[calc(var(--merino-control-h-lg)-6px)]",
};

const endPadding: Record<ControlSize, [string, string]> = {
  sm: [
    "[--pw-end:max(27px,var(--merino-control-h-sm))]",
    "[--pw-end:calc(max(24px,var(--merino-control-h-sm)-6px)*2+5px)]",
  ],
  md: [
    "[--pw-end:var(--merino-control-h-md)]",
    "[--pw-end:calc(var(--merino-control-h-md)*2-4px)]",
  ],
  lg: [
    "[--pw-end:var(--merino-control-h-lg)]",
    "[--pw-end:calc(var(--merino-control-h-lg)*2-4px)]",
  ],
};

// On a coarse pointer the end buttons grow to the hit size, so the text stops before them: one
// button, or two with the 2 px gap, plus the 3 px inset.
const coarseEndPadding: [string, string] = [
  "pointer-coarse:[--pw-end:calc(var(--merino-hit-min)+3px)]",
  "pointer-coarse:[--pw-end:calc(var(--merino-hit-min)*2+5px)]",
];

// Where the input's two paddings and its text go. start and end follow the input's own direction, which a
// shown password sets, while the label and the end buttons stay with the page; so an input with a direction
// of its own takes its sides from the page's. No selector can tell that direction: a build for older
// browsers turns :dir(rtl) into a list of languages, and the rtl: variant also matches a left-to-right part
// of a right-to-left page.
const sidesClass = {
  page: "ps-(--pw-start) pe-(--pw-end)",
  ltr: "pl-(--pw-start) pr-(--pw-end) text-left",
  rtl: "pr-(--pw-start) pl-(--pw-end) text-right",
};

const coarseHit = "pointer-coarse:min-h-(--merino-hit-min) pointer-coarse:min-w-(--merino-hit-min)";

const toneOf: Record<StrengthLevel, "none" | "danger" | "warning" | "success"> = {
  empty: "none",
  "too-short": "danger",
  weak: "danger",
  fair: "warning",
  good: "success",
  strong: "success",
};

const toneFill = {
  none: "bg-transparent",
  danger: "bg-(--merino-danger-mark,var(--merino-danger))",
  warning: "bg-(--merino-warning-mark,var(--merino-warning))",
  success: "bg-(--merino-success-mark,var(--merino-success))",
};
const toneText = {
  none: "text-fg-muted",
  danger: "text-danger-text",
  warning: "text-warning-text",
  success: "text-success-text",
};

// Labels trade places with the text-swap recipe's motion; they share one cell so nothing shifts.
const swapCell = cn(
  "col-start-1 row-start-1 transition-[opacity,translate,filter] duration-(--merino-dur-base) ease-(--merino-ease-standard)",
  "data-[active=false]:translate-y-(--merino-enter-y) data-[active=false]:opacity-0 data-[active=false]:blur-[calc(var(--merino-enter-y)/2)]",
);

// The eye icons trade places with the icon-swap recipe's scale, blur and fade.
const iconCell = cn(
  "col-start-1 row-start-1 transition-[opacity,scale,filter] duration-(--merino-dur-base) ease-(--merino-ease-standard)",
  "data-[active=false]:scale-(--merino-enter-scale) data-[active=false]:opacity-0 data-[active=false]:blur-[calc(var(--merino-enter-y)/2)]",
);

// --pw-motion is 1 for full motion and 0 for reduced. It is read from --merino-press-scale, which the
// foundation sets to 1 only for reduced motion and resolves from the nearest data-motion switch or,
// without one, the system setting; variants on data-motion ancestors would let the farther one win.
// Reduced, the check and the segments are drawn whole and only fade, with no stagger or roll.
const motionVars =
  "[--pw-motion:clamp(0,(1-var(--merino-press-scale))*1000,1)] [--pw-off-scale:calc(1-var(--pw-motion))] [--pw-off-opacity:calc(1-var(--pw-off-scale))]";

function EyeIcon() {
  return (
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
      <path d="M1.5 8s2.4-4.5 6.5-4.5S14.5 8 14.5 8s-2.4 4.5-6.5 4.5S1.5 8 1.5 8Z" />
      <circle cx="8" cy="8" r="2" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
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
      <path d="M6.6 3.7A6.6 6.6 0 0 1 8 3.5c4.1 0 6.5 4.5 6.5 4.5a11 11 0 0 1-1.6 2.1M10.1 10.1A2 2 0 0 1 5.9 5.9M4.1 4.6C2.4 5.8 1.5 8 1.5 8s2.4 4.5 6.5 4.5a6.4 6.4 0 0 0 3-.7" />
      <path d="m2 2 12 12" />
    </svg>
  );
}

function DiceIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
    >
      <rect x="2.5" y="2.5" width="11" height="11" rx="2.5" />
      <circle cx="5.75" cy="5.75" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="10.25" cy="5.75" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="8" cy="8" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="5.75" cy="10.25" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="10.25" cy="10.25" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

const digitRows = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/**
 * Digits roll with the number-tick recipe's strip; the text itself stays for assistive technology.
 * Every row lies in one place and moves itself down from there, so at rest the strip's shift
 * cancels out. Rows stacked by layout each round to a whole pixel, and a digit could miss its line.
 */
function RollingNumber({ text }: { text: string }) {
  const chars = [...text];
  return (
    // The digits are boxes, not text, so a right-to-left page would lay them out in reverse.
    <span dir="ltr" className="inline-flex tabular-nums leading-none">
      {chars.map((char, index) => {
        const key = chars.length - index;
        return (
          <span key={key} className="inline-block h-[1em] overflow-hidden">
            <span
              className="grid transition-transform ease-(--merino-ease-standard)"
              style={{
                transform: `translateY(${Number(char) * -1}em)`,
                transitionDuration: "calc(var(--merino-dur-slow) * var(--pw-motion))",
              }}
            >
              {digitRows.map((digit) => (
                <span
                  key={digit}
                  className="h-[1em] [grid-area:1/1]"
                  style={{ transform: `translateY(${digit}em)` }}
                >
                  {digit}
                </span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
}

/** Draws a hint, rolling the step's number where the words hold it. */
function HintText({ text, count }: { text: string; count: number | undefined }) {
  const at = count === undefined ? -1 : text.indexOf(String(count));
  if (count === undefined || at < 0) return <>{text}</>;
  const digits = String(count);
  return (
    <>
      {text.slice(0, at)}
      <RollingNumber text={digits} />
      {text.slice(at + digits.length)}
    </>
  );
}

/** A check that draws itself with the check-draw recipe: two bars grown from their start. */
function RuleMark({ met }: { met: boolean }) {
  const bar =
    "absolute h-[0.14em] origin-[0_50%] rounded-[0.07em] bg-current transition-[scale,opacity] ease-(--merino-ease-enter) data-[state=off]:[scale:var(--pw-off-scale)_1] data-[state=off]:opacity-(--pw-off-opacity) data-[state=on]:opacity-100 data-[state=on]:[scale:1_1]";
  const state = met ? "on" : "off";
  return (
    <span
      aria-hidden="true"
      data-slot="password-field-rule-mark"
      data-state={state}
      className={cn(
        "relative inline-flex size-4 shrink-0 items-center justify-center rounded-full border text-[length:0.75rem] transition-[background-color,border-color] duration-(--merino-dur-fast) ease-(--merino-ease-standard)",
        met
          ? "border-success-border bg-success-subtle text-success-text"
          : "border-(--merino-control-edge) bg-fill",
      )}
    >
      <span className="relative inline-block size-[1.25em]">
        {/* left, not start: a right-to-left page moves start to the other side but turns no rotation, so
            the two strokes would come apart. */}
        <span
          data-state={state}
          className={cn(bar, "left-[0.2em] top-[0.6em] w-[0.4em] duration-(--merino-dur-fast)")}
          style={{ rotate: "45deg" }}
        />
        <span
          data-state={state}
          className={cn(bar, "left-[0.48em] top-[0.88em] w-[0.9em] duration-(--merino-dur-base)")}
          // The long stroke waits for the short one while drawing; clearing takes both at once.
          style={{
            rotate: "-50deg",
            transitionDelay: met ? "calc(var(--merino-dur-fast) * var(--pw-motion))" : undefined,
          }}
        />
      </span>
    </span>
  );
}

/** A password input with show and hide, and opt-in rules, strength meter and Suggest one. */
export function PasswordField({
  label,
  description,
  error,
  invalid,
  size = "md",
  value: valueProp,
  defaultValue = "",
  onValueChange,
  revealed: revealedProp,
  defaultRevealed = false,
  onRevealedChange,
  rules: rulesProp = false,
  minLength = 12,
  strength = false,
  context = [],
  score = estimateStrength,
  onStrengthChange,
  suggest = false,
  messages: messagesProp,
  container,
  disabled,
  readOnly,
  maxLength,
  name,
  autoComplete,
  dir,
  className,
  style,
  ref,
  inputRef,
  render,
  ...inputProps
}: PasswordFieldProps) {
  const messages = { ...defaultPasswordFieldMessages, ...messagesProp };
  const [value, setValue] = useControllableState({
    value: valueProp,
    defaultValue,
    onChange: onValueChange,
  });
  const [revealed, setRevealed] = useControllableState({
    value: revealedProp,
    defaultValue: defaultRevealed,
    onChange: onRevealedChange,
  });

  const rules: readonly PasswordRule[] =
    rulesProp === true
      ? createPasswordRules({ minLength, labels: messages.rules })
      : rulesProp === false
        ? []
        : rulesProp;
  const passed = rules.map((rule) => rule.test(value));
  const met = passed.filter(Boolean).length;
  // A score prop may be a slow dictionary check, so it runs only when the meter or a listener reads it.
  const scored = strength || onStrengthChange !== undefined;
  const result: StrengthResult = scored
    ? score(value, { minLength, context })
    : { score: 0, level: "empty", hint: null };
  const word = messages.levels[result.level];
  const tone = toneOf[result.level];
  const hintText = result.hint ? messages.hint(result.hint, messages) : "";
  const hintCount =
    result.hint?.kind === "more" || result.hint?.kind === "length" ? result.hint.count : undefined;

  const hasError = error !== undefined && error !== null && error !== false;
  const isInvalid = invalid || hasError;
  const showsCopy = revealed && value.length > 0;
  // In the page's direction a symbol at either end can move to the other one: a right-to-left page would
  // draw Sunflowerfield7! as !Sunflowerfield7. So a shown password follows its own letters. An empty field
  // stays with the page, whose language its placeholder is in.
  const ownDir = dir ?? (revealed && value.length > 0 ? "auto" : undefined);
  const [pageDirection, pageDirectionRef] = useElementDirection(useDirection());

  const [status, setStatus] = useState<"quiet" | "settled" | "unfit">("quiet");
  const statusTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(statusTimer.current), []);

  const strengthChange = useRef(onStrengthChange);
  useEffect(() => {
    strengthChange.current = onStrengthChange;
  });
  useEffect(() => {
    strengthChange.current?.({ level: result.score, word, met, total: rules.length });
  }, [result.score, word, met, rules.length]);

  // Segments fill left to right and empty right to left, each half of --merino-dur-fast after the
  // one before; the stagger counts from the segment that changes first.
  const filled = result.level === "empty" ? 0 : Math.max(1, result.score);
  const [segments, setSegments] = useState({ now: filled, before: filled });
  if (segments.now !== filled) setSegments({ now: filled, before: segments.now });
  const previousFilled = segments.before;

  const groupRef = useRef<HTMLDivElement>(null);
  useErrorNudge(groupRef, hasError);

  function announceLater() {
    clearTimeout(statusTimer.current);
    if (!strength && rules.length === 0) return;
    setStatus("quiet");
    statusTimer.current = setTimeout(() => setStatus("settled"), STATUS_DELAY_MS);
  }
  // A suggestion is offered, not set: a controlled parent may refuse the value, accept it later, or
  // refuse the reveal. The offer stays pending until typing, a reset, a reveal press or a newer offer
  // replaces it; it is revealed once the value holds it, and announced and faded in once it shows.
  const [suggestion, setSuggestion] = useState<string | null>(null);
  const accepted = suggestion !== null && value === suggestion;
  const suggestionShown = accepted && revealed;
  const revealAsked = useRef<string | null>(null);
  useEffect(() => {
    if (!accepted || revealed || revealAsked.current === suggestion) return;
    revealAsked.current = suggestion;
    setRevealed(true);
  }, [accepted, suggestion, revealed, setRevealed]);
  useEffect(() => {
    const input = groupRef.current?.querySelector("input");
    if (!suggestionShown || !input || typeof input.animate !== "function") return;
    // Text-swap's fade on the new value; an input's text cannot blur on its own.
    const color = getComputedStyle(input).color;
    input.animate([{ color: "transparent" }, { color }], {
      duration: tokenMs(input, "--merino-dur-base"),
      easing: getComputedStyle(input).getPropertyValue("--merino-ease-standard").trim() || "linear",
    });
  }, [suggestionShown]);

  // Built at render, so it reads the value typing settled on, not the one typed when the timer started.
  const statusText = suggestionShown
    ? messages.suggested
    : status === "unfit"
      ? messages.noSuggestion
      : status === "settled"
        ? messages.status(strength ? word : "", met, rules.length)
        : "";

  function suggestOne() {
    // maxLength counts UTF-16 code units, as the input does; a suggestion is never cut to fit.
    let next: string | null = null;
    for (let tries = 0; tries < 10 && next === null; tries++) {
      const drawn = typeof suggest === "function" ? suggest() : generatePassword();
      if (maxLength === undefined || maxLength < 0 || drawn.length <= maxLength) next = drawn;
    }
    clearTimeout(statusTimer.current);
    if (next === null) {
      // The earlier offer is retired so its success message gives way; value and visibility stay.
      setSuggestion(null);
      setStatus("unfit");
      return;
    }
    setStatus("quiet");
    revealAsked.current = null;
    setSuggestion(next);
    setValue(next);
  }

  // Counts visibility changes other than resets, so a deferred reset knows when a later one, such as
  // a submit in the same turn, has already decided whether the password shows. Resets are not
  // counted: one may still be cancelled, and a cancelled reset must not override an accepted one.
  const revealChanges = useRef(0);

  function onReveal(next: boolean, details: BasePasswordField.Root.ChangeEventDetails) {
    if (details.reason !== "form-reset") {
      revealChanges.current += 1;
      setSuggestion(null);
      setRevealed(next);
      return;
    }
    // Base UI reports a reset from a capture listener, before the form's own handlers can cancel it,
    // so the reset is applied once the event has finished. A form reset restores the inputs it owns;
    // this one's value lives in state, so it is put back here.
    const reset = details.event;
    const change = revealChanges.current;
    setTimeout(() => {
      if (reset.defaultPrevented) return;
      setSuggestion(null);
      if (revealChanges.current === change) setRevealed(next);
      if (valueProp !== undefined) return;
      clearTimeout(statusTimer.current);
      setStatus("quiet");
      setValue(defaultValue);
    });
  }

  return (
    <Field.Root
      ref={ref}
      render={render}
      data-slot="password-field"
      data-size={size}
      data-state={isInvalid ? "invalid" : "default"}
      name={name}
      disabled={disabled}
      invalid={isInvalid || undefined}
      style={style}
      className={cn("@container flex w-full flex-col gap-1.5", motionVars, className)}
    >
      <BasePasswordField.Root revealed={revealed} onRevealedChange={onReveal} disabled={disabled}>
        <div
          data-slot="password-field-header"
          className="flex min-h-(--merino-control-h-sm) flex-wrap items-center justify-between gap-x-3"
        >
          <Field.Label
            data-slot="password-field-label"
            className="text-(length:--merino-label-size) font-(--merino-label-weight) text-fg data-disabled:text-fg-disabled font-(family-name:--merino-label-font) [text-transform:var(--merino-label-case)] tracking-(--merino-label-tracking)"
          >
            {label}
          </Field.Label>
          {suggest ? (
            <Button
              data-slot="password-field-suggest"
              variant="ghost"
              size="sm"
              disabled={disabled || readOnly}
              onClick={suggestOne}
              className="-me-(--merino-control-px-sm)"
            >
              <DiceIcon />
              {messages.suggest}
            </Button>
          ) : null}
        </div>
        <BasePasswordField.Group
          ref={groupRef}
          data-slot="password-field-control"
          className="relative flex items-center"
        >
          <BasePasswordField.Input
            ref={inputRef}
            data-slot="field"
            data-size={size}
            value={value}
            readOnly={readOnly}
            maxLength={maxLength}
            autoComplete={
              autoComplete ?? (strength || suggest ? "new-password" : "current-password")
            }
            dir={ownDir}
            onValueChange={(next) => {
              setSuggestion(null);
              if (status === "unfit") setStatus("quiet");
              setValue(next);
              announceLater();
            }}
            className={cn(
              "w-full min-w-0 rounded-control border border-(--merino-field-border) bg-(--merino-field-bg) text-(length:--merino-field-font-size) text-fg shadow-(--merino-field-shadow) placeholder:text-fg-muted",
              "transition-[border-color,box-shadow,background-color] duration-(--merino-dur-fast) ease-(--merino-ease-standard)",
              "hover:[--merino-field-border:var(--merino-border-control)] data-invalid:border-(--merino-danger-mark,var(--merino-danger))",
              "data-disabled:cursor-not-allowed data-disabled:border-(--merino-control-edge) data-disabled:bg-fill data-disabled:shadow-none data-disabled:text-fg-disabled",
              "pointer-coarse:min-h-(--merino-hit-min)",
              sidesClass[ownDir ? pageDirection : "page"],
              sizeClass[size],
              endPadding[size][showsCopy ? 1 : 0],
              coarseEndPadding[showsCopy ? 1 : 0],
            )}
            {...inputProps}
          />
          <div
            ref={pageDirectionRef}
            data-slot="password-field-actions"
            className="absolute inset-e-[3px] flex items-center gap-0.5"
          >
            {showsCopy ? (
              <CopyButton
                data-slot="password-field-copy"
                value={value}
                iconOnly
                container={container}
                variant="ghost"
                size="sm"
                disabled={disabled}
                copyLabel={messages.copy}
                copiedLabel={messages.copied}
                failedLabel={messages.copyFailed}
                className={cn("text-fg-muted", endButtonClass[size], coarseHit)}
              />
            ) : null}
            <Tooltip>
              <TooltipTrigger
                // The name stays Show password with aria-pressed, as Base UI advises; the tooltip
                // says what the next press does, and describing the toggle by it would read twice.
                aria-describedby={undefined}
                data-slot="password-field-toggle"
                render={
                  <BasePasswordField.Toggle
                    data-slot="password-field-toggle"
                    aria-label={messages.show}
                    className={cn(
                      "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-button border border-(--merino-control-edge) text-fg-muted",
                      "transition-[background-color,color] duration-(--merino-dur-fast) ease-(--merino-ease-standard)",
                      "hover:bg-fill-hover hover:text-fg active:bg-surface-active",
                      "data-disabled:cursor-not-allowed data-disabled:text-fg-disabled data-disabled:hover:bg-transparent",
                      coarseHit,
                      endButtonClass[size],
                    )}
                  >
                    <span aria-hidden="true" className="inline-grid">
                      <span data-active={!revealed} className={iconCell}>
                        <EyeIcon />
                      </span>
                      <span data-active={revealed} className={iconCell}>
                        <EyeOffIcon />
                      </span>
                    </span>
                  </BasePasswordField.Toggle>
                }
              />
              <TooltipContent container={container}>
                {revealed ? messages.hide : messages.show}
              </TooltipContent>
            </Tooltip>
          </div>
        </BasePasswordField.Group>
      </BasePasswordField.Root>
      {strength ? (
        <Meter.Root
          data-slot="password-field-meter"
          data-level={result.level}
          value={result.score}
          min={0}
          max={4}
          aria-label={messages.strength}
          aria-valuetext={[word, hintText].filter(Boolean).join(". ")}
          className="flex gap-1.5 flex-col"
        >
          <Meter.Track
            data-slot="password-field-segments"
            className="grid grid-cols-4 gap-1 bg-transparent"
          >
            {[0, 1, 2, 3].map((index) => {
              const on = index < filled;
              // Fill: the first newly filled segment starts at once. Empty: the last one starts first.
              const order = on ? index - previousFilled : previousFilled - 1 - index;
              return (
                <span
                  key={index}
                  aria-hidden="true"
                  className="h-1 overflow-hidden rounded-round bg-(--merino-track)"
                >
                  <span
                    data-slot="password-field-segment"
                    data-state={on ? "on" : "off"}
                    className={cn(
                      "block size-full origin-[0_50%] rounded-round [[dir=rtl]_&:not([dir=rtl]_[dir=ltr]_*)]:origin-[100%_50%]",
                      "transition-[scale,opacity,background-color] duration-(--merino-dur-base) ease-(--merino-ease-standard)",
                      "data-[state=off]:[scale:var(--pw-off-scale)_1] data-[state=off]:opacity-(--pw-off-opacity) data-[state=on]:[scale:1_1] data-[state=on]:opacity-100",
                      toneFill[tone],
                    )}
                    style={{
                      transitionDelay: `calc(var(--merino-dur-fast) * ${Math.max(0, order) / 2} * var(--pw-motion))`,
                    }}
                  />
                </span>
              );
            })}
          </Meter.Track>
          <div
            aria-hidden="true"
            data-slot="password-field-strength-text"
            className="flex min-h-5 items-center justify-between gap-3 text-ui-sm"
          >
            <span className={cn("inline-grid shrink-0 font-medium", toneText[tone])}>
              {(Object.keys(messages.levels) as StrengthLevel[]).map((level) => (
                <span key={level} data-active={level === result.level} className={swapCell}>
                  {messages.levels[level]}
                </span>
              ))}
            </span>
            <span data-slot="password-field-hint" className="text-end text-fg-muted">
              {/* On the outer span a dir would also turn text-end round. */}
              <span dir={lineDirection(hintText)}>
                <HintText text={hintText} count={hintCount} />
              </span>
            </span>
          </div>
        </Meter.Root>
      ) : null}
      {rules.length > 0 ? (
        <Field.Description
          data-slot="password-field-rules"
          render={<ul />}
          className="grid grid-cols-1 gap-x-4 gap-y-1.5 text-ui-sm @min-[360px]:grid-cols-2"
        >
          {rules.map((rule, index) => {
            const ok = passed[index]!;
            return (
              <li
                key={rule.id}
                data-slot="password-field-rule"
                data-state={ok ? "met" : "unmet"}
                className={cn(
                  "flex items-center gap-2 transition-colors duration-(--merino-dur-fast) ease-(--merino-ease-standard)",
                  ok ? "text-fg" : "text-fg-muted",
                )}
              >
                <RuleMark met={ok} />
                <span>
                  <span dir={lineDirection(rule.label)}>{rule.label}</span>
                  <span className="sr-only">, {ok ? messages.met : messages.notMet}</span>
                </span>
              </li>
            );
          })}
        </Field.Description>
      ) : null}
      {description ? (
        <Field.Description
          data-slot="password-field-description"
          className="text-ui-sm text-fg-muted"
        >
          {description}
        </Field.Description>
      ) : null}
      <Field.Error
        match={isInvalid ? true : undefined}
        data-slot="password-field-error"
        className="text-ui-sm text-danger-text transition-opacity duration-(--merino-enter-fade) ease-(--merino-ease-enter) data-starting-style:opacity-0"
      >
        {error}
      </Field.Error>
      <span role="status" aria-live="polite" className="sr-only" data-slot="password-field-status">
        {statusText}
      </span>
    </Field.Root>
  );
}
