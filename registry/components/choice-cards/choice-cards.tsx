"use client";

import {
  createContext,
  useContext,
  useId,
  type CSSProperties,
  type ReactNode,
  type Ref,
} from "react";
import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { CheckboxGroup as BaseCheckboxGroup } from "@base-ui/react/checkbox-group";
import { DirectionProvider, useDirection } from "@base-ui/react/direction-provider";
import { Radio as BaseRadio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import { cn, useElementDirection } from "@merino-ui/core";

type Kind = "radio" | "checkbox";

const KindContext = createContext<Kind>("radio");

interface ChoiceCardsBaseProps {
  /** Names the group, shown as a visible legend. Without one, pass aria-label. */
  legend?: ReactNode;
  /** Help text under the legend, linked with aria-describedby. */
  description?: ReactNode;
  /** Error message, linked with aria-describedby. A message marks the group invalid. */
  error?: ReactNode;
  invalid?: boolean;
  disabled?: boolean;
  /** Cards per row from the sm breakpoint up; one column below it. */
  columns?: 1 | 2 | 3;
  name?: string;
  required?: boolean;
  "aria-label"?: string;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
  /** Renders the group as another element, keeping its hooks. */
  render?: BaseRadioGroup.Props["render"];
}

export interface RadioChoiceCardsProps extends ChoiceCardsBaseProps {
  /** One card is chosen. This is the default. */
  type?: "radio";
  /** Controlled value. */
  value?: string;
  /** Initial value of an uncontrolled group. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}

export interface CheckboxChoiceCardsProps extends ChoiceCardsBaseProps {
  /** Any number of cards are chosen. */
  type: "checkbox";
  /** Controlled list of chosen values. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
}

export type ChoiceCardsProps = RadioChoiceCardsProps | CheckboxChoiceCardsProps;

const columnClass = {
  1: "grid-cols-1",
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-3",
} as const;

/** A radio or checkbox group drawn as cards. Put a ChoiceCard in it for each option. */
export function ChoiceCards(props: ChoiceCardsProps) {
  const {
    legend,
    description,
    error,
    invalid,
    columns = 1,
    className,
    children,
    ref,
    type: _type,
    value: _value,
    defaultValue: _defaultValue,
    onValueChange: _onValueChange,
    "aria-label": ariaLabel,
    ...rest
  } = props;
  const kind: Kind = props.type === "checkbox" ? "checkbox" : "radio";
  const [direction, directionRef] = useElementDirection(useDirection(), ref);
  const id = useId();
  const legendId = `${id}-legend`;
  const descriptionId = `${id}-description`;
  const errorId = `${id}-error`;
  const hasError = error !== undefined && error !== null && error !== false;
  const isInvalid = invalid || hasError;
  const shared = {
    "data-slot": "choice-cards",
    "data-type": kind,
    "data-state": isInvalid ? "invalid" : "default",
    "aria-label": ariaLabel,
    "aria-labelledby": legend ? legendId : undefined,
    "aria-describedby":
      [description ? descriptionId : null, hasError ? errorId : null].filter(Boolean).join(" ") ||
      undefined,
    className: cn("flex flex-col gap-2", className),
    ...rest,
  };
  const head = (
    <>
      {legend ? (
        <span
          id={legendId}
          data-slot="choice-cards-legend"
          className="text-(length:--merino-label-size) font-(--merino-label-weight) text-fg font-(family-name:--merino-label-font) [text-transform:var(--merino-label-case)] tracking-(--merino-label-tracking)"
        >
          {legend}
        </span>
      ) : null}
      {description ? (
        <span
          id={descriptionId}
          data-slot="choice-cards-description"
          className="text-ui-sm text-fg-muted"
        >
          {description}
        </span>
      ) : null}
    </>
  );
  const cards = (
    <div data-slot="choice-cards-list" className={cn("grid gap-3", columnClass[columns])}>
      {children}
    </div>
  );
  const tail = hasError ? (
    <p id={errorId} data-slot="choice-cards-error" className="text-ui-sm text-danger-text">
      {error}
    </p>
  ) : null;

  return (
    <KindContext.Provider value={kind}>
      {props.type === "checkbox" ? (
        <BaseCheckboxGroup
          {...shared}
          ref={directionRef}
          render={shared.render as BaseCheckboxGroup.Props["render"]}
          value={props.value}
          defaultValue={props.defaultValue}
          onValueChange={props.onValueChange ? (next) => props.onValueChange?.(next) : undefined}
        >
          {head}
          {cards}
          {tail}
        </BaseCheckboxGroup>
      ) : (
        <DirectionProvider direction={direction}>
          <BaseRadioGroup
            {...shared}
            ref={directionRef}
            aria-invalid={isInvalid || undefined}
            value={props.value}
            defaultValue={props.defaultValue}
            onValueChange={
              props.onValueChange ? (next) => props.onValueChange?.(String(next)) : undefined
            }
          >
            {head}
            {cards}
            {tail}
          </BaseRadioGroup>
        </DirectionProvider>
      )}
    </KindContext.Provider>
  );
}

export interface ChoiceCardProps {
  /** The value this card submits and selects. */
  value: string;
  /** The name of the option. It names the card for assistive technology. */
  title: ReactNode;
  /** A line under the title that says what the option means. */
  hint?: ReactNode;
  /** An amount shown at the end of the title row, such as "€12 / month". Read as part of the description. */
  price?: ReactNode;
  disabled?: boolean;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLElement>;
}

// The checked border is track-on, as on Toggle: the plain accent is fainter on a dark card than the
// border of a card nobody chose. The mark inside keeps the plain accent behind its white dot or check.
const cardClass = cn(
  "group/card relative flex w-full cursor-pointer select-none items-start gap-3 rounded-control border border-(--merino-control-edge) bg-fill p-4 text-start",
  "transition-[background-color,border-color,box-shadow,scale] duration-(--merino-dur-fast) ease-(--merino-ease-standard)",
  "hover:bg-fill-hover not-data-disabled:active:scale-(--merino-press-scale)",
  // The chosen card rises. A shadow is too faint to say so alone, so it keeps an edge the contrast
  // sweep holds at 3:1.
  "data-checked:border-track-on data-checked:bg-piece data-checked:shadow-ui-lift",
  "in-data-[state=invalid]:border-(--merino-danger-mark,var(--merino-danger))",
  "pointer-coarse:min-h-(--merino-hit-min)",
  "data-disabled:cursor-not-allowed data-disabled:bg-fill data-disabled:shadow-none",
);

const markClass = cn(
  "mt-0.5 flex size-[18px] shrink-0 items-center justify-center border border-border-control bg-fill text-accent-fg",
  "transition-[background-color,border-color] duration-(--merino-dur-fast) ease-(--merino-ease-standard)",
  "group-data-checked/card:border-accent group-data-checked/card:bg-accent",
  "group-data-disabled/card:border-hairline group-data-disabled/card:bg-fill",
);

/** One option of ChoiceCards. */
export function ChoiceCard({
  value,
  title,
  hint,
  price,
  disabled,
  className,
  style,
  ref,
}: ChoiceCardProps) {
  const kind = useContext(KindContext);
  const id = useId();
  const cardTitleId = `${id}-title`;
  const hintId = `${id}-hint`;
  const priceId = `${id}-price`;
  const describedBy =
    [hint ? hintId : null, price ? priceId : null].filter(Boolean).join(" ") || undefined;
  const body = (
    <>
      {kind === "radio" ? (
        <span
          data-slot="choice-card-mark"
          aria-hidden="true"
          className={cn(markClass, "rounded-full")}
        >
          <BaseRadio.Indicator
            keepMounted
            className="block size-2 rounded-full bg-accent-fg transition-[opacity] duration-(--merino-dur-fast) ease-(--merino-ease-standard) data-unchecked:opacity-0 forced-colors:data-checked:forced-color-adjust-none forced-colors:data-checked:bg-[Highlight] forced-colors:data-checked:data-disabled:bg-[GrayText]"
          />
        </span>
      ) : (
        <span
          data-slot="choice-card-mark"
          aria-hidden="true"
          className={cn(markClass, "rounded-checkbox")}
        >
          <BaseCheckbox.Indicator
            keepMounted
            className="flex items-center justify-center transition-[opacity] duration-(--merino-dur-fast) ease-(--merino-ease-standard) data-unchecked:opacity-0"
          >
            <svg
              viewBox="0 0 12 12"
              className="size-3"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m2.5 6.25 2.5 2.5 4.5-5" />
            </svg>
          </BaseCheckbox.Indicator>
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="flex items-baseline justify-between gap-3">
          <span
            id={cardTitleId}
            data-slot="choice-card-title"
            className="font-display text-(length:--merino-label-size) font-(--merino-label-weight) text-fg group-data-disabled/card:text-fg-disabled"
          >
            {title}
          </span>
          {price ? (
            <span
              id={priceId}
              data-slot="choice-card-price"
              className="shrink-0 text-ui-sm font-medium text-fg tabular-nums group-data-disabled/card:text-fg-disabled"
            >
              {price}
            </span>
          ) : null}
        </span>
        {hint ? (
          <span id={hintId} data-slot="choice-card-hint" className="text-ui-sm text-fg-muted">
            {hint}
          </span>
        ) : null}
      </span>
    </>
  );
  const common = {
    ref,
    value,
    disabled,
    style,
    "data-slot": "choice-card",
    "aria-labelledby": cardTitleId,
    "aria-describedby": describedBy,
    className: cn(cardClass, className),
    children: body,
  };
  return kind === "radio" ? <BaseRadio.Root {...common} /> : <BaseCheckbox.Root {...common} />;
}
