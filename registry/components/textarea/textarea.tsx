"use client";

import type { CSSProperties, ReactNode, Ref, TextareaHTMLAttributes } from "react";
import { useImperativeHandle, useRef, useState } from "react";
import { Field } from "@base-ui/react/field";
import { cn, useErrorNudge, type ControlSize } from "@merino-ui/core";

export interface TextareaProps extends Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  "className" | "style" | "value" | "defaultValue" | "onChange" | "ref"
> {
  /** Visible label. Required: a field with no name fails assistive technology. */
  label: ReactNode;
  /** Help text under the field, linked to it with aria-describedby. */
  description?: ReactNode;
  /** Error message. A message marks the field invalid and is linked through aria-describedby. */
  error?: ReactNode;
  /** Marks the field invalid without a message. */
  invalid?: boolean;
  size?: ControlSize;
  /** Controlled value. */
  value?: string;
  /** Initial value of an uncontrolled field. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Grows with its content instead of scrolling; `rows` stays the minimum. */
  autoResize?: boolean;
  /** Shows a live count next to `maxLength`. */
  showCount?: boolean;
  className?: string;
  style?: CSSProperties;
  /** The root element. Use textareaRef for the textarea. */
  ref?: Ref<HTMLDivElement>;
  textareaRef?: Ref<HTMLTextAreaElement>;
  /** Renders the root as another element. */
  render?: Field.Root.Props["render"];
}

const sizeClass: Record<ControlSize, string> = {
  sm: "px-(--merino-control-px-sm) py-1.5",
  md: "px-(--merino-control-px-md) py-2",
  lg: "px-(--merino-control-px-lg) py-2.5",
};

export function Textarea({
  label,
  description,
  error,
  invalid,
  size = "md",
  value,
  defaultValue,
  onValueChange,
  autoResize,
  showCount,
  rows = 3,
  maxLength,
  disabled,
  name,
  className,
  style,
  ref,
  textareaRef,
  render,
  ...textareaProps
}: TextareaProps) {
  const isInvalid = invalid || (error !== undefined && error !== null && error !== false);
  const [innerValue, setInnerValue] = useState(defaultValue ?? "");
  const length = value !== undefined ? value.length : innerValue.length;
  const controlRef = useRef<HTMLTextAreaElement>(null);
  useImperativeHandle(textareaRef, () => controlRef.current as HTMLTextAreaElement, []);
  useErrorNudge(controlRef, error !== undefined && error !== null && error !== false);
  return (
    <Field.Root
      ref={ref}
      render={render}
      data-slot="textarea"
      data-size={size}
      data-state={isInvalid ? "invalid" : "default"}
      name={name}
      disabled={disabled}
      invalid={isInvalid || undefined}
      style={style}
      className={cn("flex w-full flex-col gap-1.5", className)}
    >
      <Field.Label
        data-slot="textarea-label"
        className="text-(length:--merino-label-size) font-(--merino-label-weight) text-fg data-disabled:text-fg-disabled font-(family-name:--merino-label-font) [text-transform:var(--merino-label-case)] tracking-(--merino-label-tracking)"
      >
        {label}
      </Field.Label>
      <Field.Control
        ref={controlRef}
        render={<textarea rows={rows} maxLength={maxLength} />}
        data-slot="textarea-field"
        data-size={size}
        value={value}
        defaultValue={defaultValue}
        onValueChange={(next) => {
          setInnerValue(next);
          onValueChange?.(next);
        }}
        className={cn(
          "min-h-16 w-full min-w-0 resize-y rounded-control border border-(--merino-field-border) bg-(--merino-field-bg) text-(length:--merino-field-font-size) leading-ui-body text-fg shadow-(--merino-field-shadow) placeholder:text-fg-muted",
          "transition-[border-color,box-shadow,background-color] duration-(--merino-dur-fast) ease-(--merino-ease-standard)",
          "hover:[--merino-field-border:var(--merino-border-control)] data-invalid:border-(--merino-danger-mark,var(--merino-danger))",
          "data-disabled:cursor-not-allowed data-disabled:resize-none data-disabled:border-(--merino-control-edge) data-disabled:bg-fill data-disabled:shadow-none data-disabled:text-fg-disabled",
          autoResize ? "field-sizing-content resize-none" : null,
          sizeClass[size],
        )}
        {...(textareaProps as object)}
      />
      <div className="flex items-start justify-between gap-(--merino-gap-inline)">
        <div className="flex min-w-0 flex-col gap-1.5">
          {description ? (
            <Field.Description
              data-slot="textarea-description"
              className="text-ui-sm text-fg-muted"
            >
              {description}
            </Field.Description>
          ) : null}
          <Field.Error
            match={isInvalid ? true : undefined}
            data-slot="textarea-error"
            className="text-ui-sm text-danger-text transition-opacity duration-(--merino-enter-fade) ease-(--merino-ease-enter) data-starting-style:opacity-0"
          >
            {error}
          </Field.Error>
        </div>
        {showCount && maxLength !== undefined ? (
          <span
            data-slot="textarea-count"
            className="ms-auto shrink-0 text-ui-sm text-fg-muted tabular-nums"
          >
            {length} / {maxLength}
          </span>
        ) : null}
      </div>
    </Field.Root>
  );
}
