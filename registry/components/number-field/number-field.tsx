"use client";

import {
  useId,
  useRef,
  type CSSProperties,
  type InputHTMLAttributes,
  type ReactNode,
  type Ref,
} from "react";
import { Field } from "@base-ui/react/field";
import { NumberField as BaseNumberField } from "@base-ui/react/number-field";
import { cn, useErrorNudge, type ControlSize } from "@merino-ui/core";

type RootOptions = Pick<
  BaseNumberField.Root.Props,
  | "min"
  | "max"
  | "step"
  | "smallStep"
  | "largeStep"
  | "format"
  | "locale"
  | "snapOnStep"
  | "allowOutOfRange"
  | "allowWheelScrub"
  | "readOnly"
  | "required"
  | "form"
  | "onValueCommitted"
>;

export interface NumberFieldProps
  extends
    RootOptions,
    Omit<
      InputHTMLAttributes<HTMLInputElement>,
      | keyof RootOptions
      | "size"
      | "className"
      | "style"
      | "value"
      | "defaultValue"
      | "onChange"
      | "ref"
      | "type"
    > {
  /** Visible label. Required: a field with no name fails assistive technology. */
  label: ReactNode;
  /** Help text under the field, linked with aria-describedby. */
  description?: ReactNode;
  /** Error message. A message marks the field invalid and is linked to the input through aria-describedby. */
  error?: ReactNode;
  /** Marks the field invalid without a message. */
  invalid?: boolean;
  size?: ControlSize;
  /** Text after the number, such as "seats" or "kg". It is read with the value: "12", then "seats". */
  unit?: ReactNode;
  /** Name of the minus button. */
  decrementLabel?: string;
  /** Name of the plus button. */
  incrementLabel?: string;
  /** Controlled value; null is an empty field. */
  value?: number | null;
  /** Initial value of an uncontrolled field. */
  defaultValue?: number;
  onValueChange?: (value: number | null) => void;
  className?: string;
  style?: CSSProperties;
  /** The root element. Use inputRef for the input. */
  ref?: Ref<HTMLDivElement>;
  inputRef?: Ref<HTMLInputElement>;
  /** Renders the root as another element. */
  render?: Field.Root.Props["render"];
}

const sizeClass: Record<ControlSize, string> = {
  sm: "h-(--merino-control-h-sm)",
  md: "h-(--merino-control-h-md)",
  lg: "h-(--merino-control-h-lg)",
};

const stepperClass = cn(
  "flex shrink-0 cursor-pointer items-center justify-center bg-transparent text-fg-muted",
  "relative aspect-square h-full pointer-coarse:min-w-(--merino-hit-min)",
  // The frame's own line is outside the button and takes 2 px of the 44: a press on it counts too.
  "pointer-coarse:before:absolute pointer-coarse:before:-inset-px pointer-coarse:before:content-['']",
  "transition-[background-color,color] duration-(--merino-dur-fast) ease-(--merino-ease-standard)",
  "not-data-disabled:hover:bg-fill-hover not-data-disabled:hover:text-fg",
  "not-data-disabled:active:bg-surface-active",
  "data-disabled:cursor-not-allowed data-disabled:text-fg-disabled",
);

function Glyph({ plus }: { plus?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    >
      <path d={plus ? "M3.5 8h9M8 3.5v9" : "M3.5 8h9"} />
    </svg>
  );
}

export function NumberField({
  label,
  description,
  error,
  invalid,
  size = "md",
  unit,
  decrementLabel = "Decrease",
  incrementLabel = "Increase",
  value,
  defaultValue,
  onValueChange,
  disabled,
  name,
  className,
  style,
  ref,
  inputRef,
  render,
  min,
  max,
  step,
  smallStep,
  largeStep,
  format,
  locale,
  snapOnStep,
  allowOutOfRange,
  allowWheelScrub,
  readOnly,
  required,
  form,
  onValueCommitted,
  ...inputProps
}: NumberFieldProps) {
  const isInvalid = invalid || (error !== undefined && error !== null && error !== false);
  const unitId = useId();
  const groupRef = useRef<HTMLDivElement>(null);
  const nudge = useErrorNudge(groupRef, error !== undefined && error !== null && error !== false);
  return (
    <Field.Root
      ref={ref}
      render={render}
      data-slot="number-field"
      data-size={size}
      data-state={isInvalid ? "invalid" : "default"}
      name={name}
      disabled={disabled}
      invalid={isInvalid || undefined}
      style={style}
      className={cn("flex w-full flex-col gap-1.5", className)}
    >
      <Field.Label
        data-slot="number-field-label"
        className="text-(length:--merino-label-size) font-(--merino-label-weight) text-fg data-disabled:text-fg-disabled font-(family-name:--merino-label-font) [text-transform:var(--merino-label-case)] tracking-(--merino-label-tracking)"
      >
        {label}
      </Field.Label>
      <BaseNumberField.Root
        value={value}
        defaultValue={defaultValue}
        onValueChange={(next, details) => {
          // Steppers and arrow keys change the value with no input event. Leaving the field also
          // commits a value, which is not an edit.
          if (details.reason !== "input-blur") nudge.edited();
          onValueChange?.(next);
        }}
        disabled={disabled}
        inputRef={inputRef}
        data-slot="number-field-root"
        min={min}
        max={max}
        step={step}
        smallStep={smallStep}
        largeStep={largeStep}
        format={format}
        locale={locale}
        snapOnStep={snapOnStep}
        allowOutOfRange={allowOutOfRange}
        allowWheelScrub={allowWheelScrub}
        readOnly={readOnly}
        required={required}
        form={form}
        onValueCommitted={onValueCommitted}
      >
        <BaseNumberField.Group
          ref={groupRef}
          data-slot="number-field-group"
          className={cn(
            // Clipped sideways only: a clip at the top and bottom would cut the buttons' touch area to 42 px.
            "flex w-full items-stretch overflow-x-clip rounded-control border border-(--merino-field-border) bg-(--merino-field-bg) shadow-(--merino-field-shadow)",
            "transition-[border-color] duration-(--merino-dur-fast) ease-(--merino-ease-standard)",
            "hover:[--merino-field-border:var(--merino-border-control)] in-data-invalid:border-(--merino-danger-mark,var(--merino-danger))",
            "has-[:focus-visible]:border-ring has-[:focus-visible]:shadow-(--merino-focus-ring-field)",
            "in-data-disabled:cursor-not-allowed in-data-disabled:border-(--merino-control-edge) in-data-disabled:bg-fill in-data-disabled:shadow-none",
            "pointer-coarse:min-h-(--merino-hit-min)",
            sizeClass[size],
          )}
        >
          <BaseNumberField.Decrement
            data-slot="number-field-decrement"
            aria-label={decrementLabel}
            className={cn(
              stepperClass,
              "rounded-s-[calc(var(--merino-radius-control)-1px)] border-e border-(--merino-control-edge) contrast-more:in-data-invalid:border-(--merino-danger-mark,var(--merino-danger))",
            )}
          >
            <Glyph />
          </BaseNumberField.Decrement>
          <BaseNumberField.Input
            data-slot="number-field-input"
            {...inputProps}
            aria-describedby={
              [inputProps["aria-describedby"], unit ? unitId : null].filter(Boolean).join(" ") ||
              undefined
            }
            // w-full, or the width a browser gives an input keeps the field from narrowing with its column.
            // px-1, as a field's usual padding leaves a narrow one no room for the number between its buttons.
            className="w-full min-w-0 flex-1 bg-transparent px-1 text-center text-(length:--merino-field-font-size) text-fg tabular-nums outline-none focus-visible:shadow-none! placeholder:text-fg-muted disabled:cursor-not-allowed disabled:text-fg-disabled"
          />
          {unit ? (
            <span
              id={unitId}
              data-slot="number-field-unit"
              className="flex shrink-0 items-center pe-(--merino-control-px-sm) text-(length:--merino-field-font-size) text-fg-muted"
            >
              {unit}
            </span>
          ) : null}
          <BaseNumberField.Increment
            data-slot="number-field-increment"
            aria-label={incrementLabel}
            className={cn(
              stepperClass,
              "rounded-e-[calc(var(--merino-radius-control)-1px)] border-s border-(--merino-control-edge) contrast-more:in-data-invalid:border-(--merino-danger-mark,var(--merino-danger))",
            )}
          >
            <Glyph plus />
          </BaseNumberField.Increment>
        </BaseNumberField.Group>
      </BaseNumberField.Root>
      {description ? (
        <Field.Description
          data-slot="number-field-description"
          className="text-ui-sm text-fg-muted"
        >
          {description}
        </Field.Description>
      ) : null}
      <Field.Error
        match={isInvalid ? true : undefined}
        data-slot="number-field-error"
        className="text-ui-sm text-danger-text transition-opacity duration-(--merino-enter-fade) ease-(--merino-ease-enter) data-starting-style:opacity-0"
      >
        {error}
      </Field.Error>
    </Field.Root>
  );
}
