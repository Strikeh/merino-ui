"use client";

import { useId, type CSSProperties, type ReactNode, type Ref } from "react";
import { DirectionProvider, useDirection } from "@base-ui/react/direction-provider";
import { Radio as BaseRadio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import { cn, useElementDirection } from "@merino-ui/core";

export interface RadioGroupProps extends Omit<
  BaseRadioGroup.Props,
  "className" | "style" | "ref" | "onValueChange" | "value" | "defaultValue"
> {
  /** Names the group, shown as a visible legend. Without one, pass aria-label. */
  legend?: ReactNode;
  /** Help text under the legend, linked with aria-describedby. */
  description?: ReactNode;
  /** Controlled value. */
  value?: string;
  /** Initial value of an uncontrolled group. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Lays the options out in a row instead of a column. */
  orientation?: "vertical" | "horizontal";
  invalid?: boolean;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

export function RadioGroup({
  legend,
  description,
  onValueChange,
  orientation = "vertical",
  invalid,
  className,
  children,
  ref,
  "aria-describedby": describedBy,
  ...props
}: RadioGroupProps) {
  const id = useId();
  const legendId = `${id}-legend`;
  const descriptionId = `${id}-description`;
  const [direction, directionRef] = useElementDirection(useDirection(), ref);
  return (
    // The browser's own radio buttons swap Left and Right on a right-to-left page in a column too.
    <DirectionProvider direction={direction}>
      <BaseRadioGroup
        ref={directionRef}
        data-slot="radio-group"
        data-orientation={orientation}
        data-state={invalid ? "invalid" : "default"}
        aria-labelledby={legend ? legendId : undefined}
        aria-invalid={invalid || undefined}
        aria-describedby={
          [describedBy, description ? descriptionId : null].filter(Boolean).join(" ") || undefined
        }
        onValueChange={onValueChange ? (next) => onValueChange(String(next)) : undefined}
        className={cn("flex flex-col gap-3", className)}
        {...props}
      >
        {legend ? (
          <span
            id={legendId}
            data-slot="radio-group-legend"
            className="text-(length:--merino-label-size) font-(--merino-label-weight) text-fg font-(family-name:--merino-label-font) [text-transform:var(--merino-label-case)] tracking-(--merino-label-tracking)"
          >
            {legend}
          </span>
        ) : null}
        {description ? (
          <span
            id={descriptionId}
            data-slot="radio-group-description"
            className="-mt-2 text-ui-sm text-fg-muted"
          >
            {description}
          </span>
        ) : null}
        <div
          data-slot="radio-group-options"
          className={cn(
            "flex gap-3",
            orientation === "horizontal" ? "flex-row flex-wrap gap-x-6" : "flex-col",
          )}
        >
          {children}
        </div>
      </BaseRadioGroup>
    </DirectionProvider>
  );
}

export interface RadioProps extends Omit<
  BaseRadio.Root.Props,
  "className" | "style" | "ref" | "children"
> {
  /** The value this option submits and selects. */
  value: string;
  /** Visible label. Without one, pass aria-label. */
  label?: ReactNode;
  /** Help text under the label, linked with aria-describedby. */
  description?: ReactNode;
  /** Applied to the radio control, not to the label wrapper. */
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLElement>;
}

export function Radio({
  label,
  description,
  className,
  style,
  ref,
  id,
  "aria-describedby": describedBy,
  ...props
}: RadioProps) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const descriptionId = `${controlId}-description`;

  const control = (
    <BaseRadio.Root
      ref={ref}
      id={controlId}
      data-slot="radio"
      style={style}
      aria-describedby={
        [describedBy, description ? descriptionId : null].filter(Boolean).join(" ") || undefined
      }
      className={cn(
        "relative inline-flex size-[18px] shrink-0 cursor-pointer select-none items-center justify-center rounded-full border border-border-control bg-fill",
        "transition-[background-color,border-color,box-shadow,scale] duration-(--merino-dur-fast) ease-(--merino-ease-standard)",
        "hover:border-fg-subtle not-data-disabled:active:scale-(--merino-press-scale) in-data-[state=invalid]:border-(--merino-danger-mark,var(--merino-danger))",
        "data-checked:border-accent data-checked:bg-accent data-checked:hover:bg-accent-hover",
        "pointer-coarse:before:absolute pointer-coarse:before:-inset-3 pointer-coarse:before:content-['']",
        "data-disabled:cursor-not-allowed data-disabled:border-hairline data-disabled:bg-fill",
        "data-disabled:data-checked:bg-surface-active",
        className,
      )}
      {...props}
    >
      <BaseRadio.Indicator
        keepMounted
        data-slot="radio-indicator"
        className="block size-2 rounded-full bg-accent-fg [transition:scale_var(--merino-spring-toggle),opacity_var(--merino-dur-fast)_var(--merino-ease-standard)] data-unchecked:scale-(--merino-enter-scale) data-unchecked:opacity-0 data-disabled:bg-fg-disabled forced-colors:data-checked:forced-color-adjust-none forced-colors:data-checked:bg-[Highlight] forced-colors:data-checked:data-disabled:bg-[GrayText]"
      />
    </BaseRadio.Root>
  );

  if (label === undefined && description === undefined) return control;

  return (
    <div data-slot="radio-field" className="inline-flex items-start gap-(--merino-gap-inline)">
      <span className="flex h-(--merino-switch-h) items-center">{control}</span>
      <span className="flex flex-col gap-0.5">
        {label ? (
          <label
            data-slot="radio-label"
            htmlFor={controlId}
            className="cursor-pointer text-(length:--merino-label-size) leading-(--merino-switch-h) font-(--merino-label-weight) text-fg"
          >
            {label}
          </label>
        ) : null}
        {description ? (
          <span
            id={descriptionId}
            data-slot="radio-description"
            className="text-ui-sm text-fg-muted"
          >
            {description}
          </span>
        ) : null}
      </span>
    </div>
  );
}
