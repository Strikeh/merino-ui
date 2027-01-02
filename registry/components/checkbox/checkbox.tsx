"use client";

import { useId, type CSSProperties, type ReactNode, type Ref } from "react";
import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { CheckboxGroup as BaseCheckboxGroup } from "@base-ui/react/checkbox-group";
import { cn } from "@merino-ui/core";

export interface CheckboxProps extends Omit<
  BaseCheckbox.Root.Props,
  "className" | "style" | "ref" | "onCheckedChange" | "children"
> {
  /** Visible label. Without one, pass aria-label or aria-labelledby. */
  label?: ReactNode;
  /** Help text under the label, linked with aria-describedby. */
  description?: ReactNode;
  /** Controlled state. */
  checked?: boolean;
  /** Initial state of an uncontrolled checkbox. */
  defaultChecked?: boolean;
  /** Shows the mixed state, for a parent of partly selected children. */
  indeterminate?: boolean;
  /** Marks the checkbox invalid. */
  invalid?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  /** Applied to the checkbox control, not to the label wrapper. */
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLElement>;
}

export function Checkbox({
  label,
  description,
  invalid,
  onCheckedChange,
  className,
  style,
  ref,
  id,
  "aria-describedby": describedBy,
  ...props
}: CheckboxProps) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const descriptionId = `${controlId}-description`;

  const control = (
    <BaseCheckbox.Root
      ref={ref}
      id={controlId}
      data-slot="checkbox"
      data-state={invalid ? "invalid" : "default"}
      aria-invalid={invalid || undefined}
      style={style}
      aria-describedby={
        [describedBy, description ? descriptionId : null].filter(Boolean).join(" ") || undefined
      }
      onCheckedChange={onCheckedChange ? (next) => onCheckedChange(next) : undefined}
      className={cn(
        "relative inline-flex size-[18px] shrink-0 cursor-pointer items-center justify-center rounded-checkbox border border-border-control bg-fill text-accent-fg",
        "transition-[background-color,border-color,box-shadow,scale] duration-(--merino-dur-fast) ease-(--merino-ease-standard)",
        "hover:border-fg-subtle not-data-disabled:active:scale-(--merino-press-scale)",
        "data-checked:border-accent data-checked:bg-accent data-checked:hover:bg-accent-hover data-indeterminate:border-accent data-indeterminate:bg-accent data-indeterminate:hover:bg-accent-hover",
        "data-[state=invalid]:border-(--merino-danger-mark,var(--merino-danger))",
        "pointer-coarse:before:absolute pointer-coarse:before:-inset-3 pointer-coarse:before:content-['']",
        "data-disabled:cursor-not-allowed data-disabled:border-hairline data-disabled:bg-fill data-disabled:text-fg-disabled",
        "data-disabled:data-checked:bg-surface-active data-disabled:data-indeterminate:bg-surface-active",
        className,
      )}
      {...props}
    >
      <BaseCheckbox.Indicator
        keepMounted
        data-slot="checkbox-indicator"
        className="flex items-center justify-center [transition:scale_var(--merino-spring-toggle),opacity_var(--merino-dur-fast)_var(--merino-ease-standard)] data-unchecked:scale-(--merino-enter-scale) data-unchecked:opacity-0"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 12 12"
          className="size-3"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {props.indeterminate ? <path d="M2.5 6h7" /> : <path d="m2.5 6.25 2.5 2.5 4.5-5" />}
        </svg>
      </BaseCheckbox.Indicator>
    </BaseCheckbox.Root>
  );

  if (label === undefined && description === undefined) return control;

  return (
    <div data-slot="checkbox-field" className="inline-flex items-start gap-(--merino-gap-inline)">
      <span className="flex h-(--merino-switch-h) items-center">{control}</span>
      <span className="flex flex-col gap-0.5">
        {label ? (
          <label
            data-slot="checkbox-label"
            htmlFor={controlId}
            className="cursor-pointer text-(length:--merino-label-size) leading-(--merino-switch-h) font-(--merino-label-weight) text-fg"
          >
            {label}
          </label>
        ) : null}
        {description ? (
          <span
            id={descriptionId}
            data-slot="checkbox-description"
            className="text-ui-sm text-fg-muted"
          >
            {description}
          </span>
        ) : null}
      </span>
    </div>
  );
}

export interface CheckboxGroupProps extends Omit<
  BaseCheckboxGroup.Props,
  "className" | "style" | "ref" | "onValueChange"
> {
  /** Names the group. Rendered as a visible legend. */
  legend?: ReactNode;
  /** Controlled list of checked values. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

/** Groups checkboxes that share one list of values. Each child Checkbox needs a `value`. */
export function CheckboxGroup({
  legend,
  onValueChange,
  className,
  children,
  ref,
  ...props
}: CheckboxGroupProps) {
  const legendId = useId();
  return (
    <BaseCheckboxGroup
      ref={ref}
      data-slot="checkbox-group"
      aria-labelledby={legend ? legendId : undefined}
      onValueChange={onValueChange ? (next) => onValueChange(next) : undefined}
      className={cn("flex flex-col gap-3", className)}
      {...props}
    >
      {legend ? (
        <span
          id={legendId}
          data-slot="checkbox-group-legend"
          className="text-(length:--merino-label-size) font-(--merino-label-weight) text-fg font-(family-name:--merino-label-font) [text-transform:var(--merino-label-case)] tracking-(--merino-label-tracking)"
        >
          {legend}
        </span>
      ) : null}
      {children}
    </BaseCheckboxGroup>
  );
}
