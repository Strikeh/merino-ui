"use client";

import { useRef, type CSSProperties, type ReactNode, type Ref } from "react";
import { DirectionProvider } from "@base-ui/react/direction-provider";
import { Field } from "@base-ui/react/field";
import { OTPField } from "@base-ui/react/otp-field";
import { cn, useErrorNudge, type ControlSize, type TextDirection } from "@merino-ui/core";

export interface CodeFieldProps extends Omit<
  OTPField.Root.Props,
  | "className"
  | "style"
  | "ref"
  | "children"
  | "render"
  | "onValueChange"
  | "onValueComplete"
  | "length"
> {
  /** Visible label. Required: a field with no name fails assistive technology. */
  label: ReactNode;
  /** Help text under the boxes, linked with aria-describedby. */
  description?: ReactNode;
  /** Error message. A message marks the field invalid and is linked to the boxes through aria-describedby. */
  error?: ReactNode;
  /** Marks the field invalid without a message. */
  invalid?: boolean;
  size?: ControlSize;
  /** How many characters the code has, one box each. */
  length?: number;
  /**
   * Which way the boxes run. Digits read left to right in Arabic and Hebrew too, so a right-to-left page
   * does not turn them; a code in the letters of such a script takes "rtl".
   */
  dir?: TextDirection;
  /** Controlled value, without separators. */
  value?: string;
  /** Initial value of an uncontrolled field. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Called once when every box is filled, by typing or by pasting the whole code. */
  onComplete?: (value: string) => void;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
  /** Renders the root as another element. */
  render?: Field.Root.Props["render"];
}

const boxClass: Record<ControlSize, string> = {
  sm: "h-(--merino-control-h-sm) w-(--merino-control-h-sm)",
  md: "h-(--merino-control-h-md) w-(--merino-control-h-md)",
  lg: "h-(--merino-control-h-lg) w-(--merino-control-h-lg)",
};

export function CodeField({
  label,
  description,
  error,
  invalid,
  size = "md",
  length = 6,
  dir = "ltr",
  value,
  defaultValue,
  onValueChange,
  onComplete,
  disabled,
  name,
  className,
  style,
  ref,
  render,
  ...otpProps
}: CodeFieldProps) {
  const isInvalid = invalid || (error !== undefined && error !== null && error !== false);
  const boxesRef = useRef<HTMLDivElement>(null);
  const nudge = useErrorNudge(boxesRef, error !== undefined && error !== null && error !== false);
  return (
    <Field.Root
      ref={ref}
      render={render}
      data-slot="code-field"
      data-size={size}
      data-state={isInvalid ? "invalid" : "default"}
      name={name}
      disabled={disabled}
      invalid={isInvalid || undefined}
      style={style}
      className={cn("flex w-full flex-col gap-1.5", className)}
    >
      <Field.Label
        data-slot="code-field-label"
        className="text-(length:--merino-label-size) font-(--merino-label-weight) text-fg data-disabled:text-fg-disabled font-(family-name:--merino-label-font) [text-transform:var(--merino-label-case)] tracking-(--merino-label-tracking)"
      >
        {label}
      </Field.Label>
      {/* The browser orders the boxes by the dir attribute and Base UI maps the arrow keys by the
          provider, so the row needs both. */}
      <DirectionProvider direction={dir}>
        <OTPField.Root
          ref={boxesRef}
          dir={dir}
          length={length}
          value={value}
          defaultValue={defaultValue}
          onValueChange={onValueChange ? (next) => onValueChange(next) : undefined}
          onValueComplete={(next) => {
            // A full code is an entry handed in, so a server's answer to it may nudge.
            nudge.settled();
            onComplete?.(next);
          }}
          disabled={disabled}
          data-slot="code-field-boxes"
          // As wide as its boxes only: on a right-to-left page a full-width row that runs left to right
          // would put them on the left, away from their label.
          className="flex w-fit max-w-full gap-2"
          {...otpProps}
        >
          {Array.from({ length }, (_, index) => (
            <OTPField.Input
              key={index}
              data-slot="code-field-box"
              className={cn(
                "min-w-0 rounded-control border border-(--merino-field-border) bg-(--merino-field-bg) text-center text-(length:--merino-field-font-size) text-fg tabular-nums shadow-(--merino-field-shadow)",
                "transition-[border-color,box-shadow,background-color] duration-(--merino-dur-fast) ease-(--merino-ease-standard)",
                "enabled:hover:[--merino-field-border:var(--merino-border-control)] in-data-invalid:border-(--merino-danger-mark,var(--merino-danger))",
                "enabled:not-in-data-invalid:data-filled:border-fg-subtle",
                "disabled:cursor-not-allowed disabled:border-(--merino-control-edge) disabled:bg-fill disabled:shadow-none disabled:text-fg-disabled",
                "pointer-coarse:min-h-(--merino-hit-min)",
                boxClass[size],
              )}
            />
          ))}
        </OTPField.Root>
      </DirectionProvider>
      {description ? (
        <Field.Description data-slot="code-field-description" className="text-ui-sm text-fg-muted">
          {description}
        </Field.Description>
      ) : null}
      <Field.Error
        match={isInvalid ? true : undefined}
        data-slot="code-field-error"
        className="text-ui-sm text-danger-text transition-opacity duration-(--merino-enter-fade) ease-(--merino-ease-enter) data-starting-style:opacity-0"
      >
        {error}
      </Field.Error>
    </Field.Root>
  );
}
