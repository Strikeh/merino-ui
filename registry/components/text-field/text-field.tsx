"use client";

import {
  useRef,
  type CSSProperties,
  type InputHTMLAttributes,
  type ReactNode,
  type Ref,
} from "react";
import { Field } from "@base-ui/react/field";
import { cn, useErrorNudge, type ControlSize } from "@merino-ui/core";

export interface TextFieldProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "size" | "className" | "style" | "value" | "defaultValue" | "onChange" | "ref"
> {
  /** Visible label. Required: a field with no name fails assistive technology. */
  label: ReactNode;
  /** Help text under the field, linked to it with aria-describedby. */
  description?: ReactNode;
  /** Error message. A message marks the field invalid and is linked to the input through aria-describedby; it is not a live region. */
  error?: ReactNode;
  /** Marks the field invalid without a message. */
  invalid?: boolean;
  size?: ControlSize;
  /** Controlled value. */
  value?: string;
  /** Initial value of an uncontrolled field. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Icon or text drawn inside the field before the value. Decorative: it is hidden from assistive technology. */
  leading?: ReactNode;
  /** Icon or text drawn inside the field after the value. */
  trailing?: ReactNode;
  className?: string;
  style?: CSSProperties;
  /** The root element. Use inputRef for the input. */
  ref?: Ref<HTMLDivElement>;
  inputRef?: Ref<HTMLInputElement>;
  /** Renders the root as another element. */
  render?: Field.Root.Props["render"];
}

const sizeClass: Record<ControlSize, string> = {
  sm: "h-(--merino-control-h-sm) px-(--merino-control-px-sm)",
  md: "h-(--merino-control-h-md) px-(--merino-control-px-md)",
  lg: "h-(--merino-control-h-lg) px-(--merino-control-px-lg)",
};

export function TextField({
  label,
  description,
  error,
  invalid,
  size = "md",
  value,
  defaultValue,
  onValueChange,
  leading,
  trailing,
  disabled,
  name,
  className,
  style,
  ref,
  inputRef,
  render,
  ...inputProps
}: TextFieldProps) {
  const isInvalid = invalid || (error !== undefined && error !== null && error !== false);
  const controlRef = useRef<HTMLDivElement>(null);
  useErrorNudge(controlRef, error !== undefined && error !== null && error !== false);
  return (
    <Field.Root
      ref={ref}
      render={render}
      data-slot="text-field"
      data-size={size}
      data-state={isInvalid ? "invalid" : "default"}
      name={name}
      disabled={disabled}
      invalid={isInvalid || undefined}
      style={style}
      className={cn("flex w-full flex-col gap-1.5", className)}
    >
      <Field.Label
        data-slot="text-field-label"
        className="text-(length:--merino-label-size) font-(--merino-label-weight) text-fg data-disabled:text-fg-disabled font-(family-name:--merino-label-font) [text-transform:var(--merino-label-case)] tracking-(--merino-label-tracking)"
      >
        {label}
      </Field.Label>
      <div ref={controlRef} data-slot="text-field-control" className="relative flex items-center">
        {leading ? (
          <span
            data-slot="text-field-leading"
            aria-hidden="true"
            className="pointer-events-none absolute inset-s-(--merino-control-px-sm) flex items-center text-fg-muted"
          >
            {leading}
          </span>
        ) : null}
        <Field.Control
          ref={inputRef}
          data-slot="field"
          data-size={size}
          value={value}
          defaultValue={defaultValue}
          onValueChange={onValueChange ? (next) => onValueChange(next) : undefined}
          className={cn(
            "w-full min-w-0 rounded-control border border-(--merino-field-border) bg-(--merino-field-bg) text-(length:--merino-field-font-size) text-fg shadow-(--merino-field-shadow) placeholder:text-fg-muted",
            "transition-[border-color,box-shadow,background-color] duration-(--merino-dur-fast) ease-(--merino-ease-standard)",
            "hover:[--merino-field-border:var(--merino-border-control)] data-invalid:border-(--merino-danger-mark,var(--merino-danger))",
            "data-disabled:cursor-not-allowed data-disabled:border-(--merino-control-edge) data-disabled:bg-fill data-disabled:shadow-none data-disabled:text-fg-disabled",
            "pointer-coarse:min-h-(--merino-hit-min)",
            "[&::-webkit-search-cancel-button]:cursor-pointer [&::-webkit-search-cancel-button]:grayscale",
            sizeClass[size],
            leading ? "ps-8" : null,
            trailing ? "pe-8" : null,
          )}
          {...inputProps}
        />
        {trailing ? (
          <span
            data-slot="text-field-trailing"
            aria-hidden="true"
            className="pointer-events-none absolute inset-e-(--merino-control-px-sm) flex items-center text-fg-muted"
          >
            {trailing}
          </span>
        ) : null}
      </div>
      {description ? (
        <Field.Description data-slot="text-field-description" className="text-ui-sm text-fg-muted">
          {description}
        </Field.Description>
      ) : null}
      <Field.Error
        match={isInvalid ? true : undefined}
        data-slot="text-field-error"
        className="text-ui-sm text-danger-text transition-opacity duration-(--merino-enter-fade) ease-(--merino-ease-enter) data-starting-style:opacity-0"
      >
        {error}
      </Field.Error>
    </Field.Root>
  );
}
