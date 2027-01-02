"use client";

import { useId, type CSSProperties, type ReactNode, type Ref } from "react";
import { Switch as BaseSwitch } from "@base-ui/react/switch";
import { cn } from "@merino-ui/core";

export interface SwitchProps extends Omit<
  BaseSwitch.Root.Props,
  "className" | "style" | "ref" | "onCheckedChange" | "children"
> {
  /** Visible label. Without one, pass aria-label or aria-labelledby. */
  label?: ReactNode;
  /** Help text under the label, linked with aria-describedby. */
  description?: ReactNode;
  /** Controlled state. */
  checked?: boolean;
  /** Initial state of an uncontrolled switch. */
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  /** Applied to the switch control, not to the label wrapper. */
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLElement>;
}

export function Switch({
  label,
  description,
  onCheckedChange,
  className,
  style,
  ref,
  id,
  "aria-describedby": describedBy,
  ...props
}: SwitchProps) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const descriptionId = `${controlId}-description`;

  const control = (
    <BaseSwitch.Root
      ref={ref}
      id={controlId}
      data-slot="switch"
      style={style}
      aria-describedby={
        [describedBy, description ? descriptionId : null].filter(Boolean).join(" ") || undefined
      }
      onCheckedChange={onCheckedChange ? (next) => onCheckedChange(next) : undefined}
      className={cn(
        "group/switch relative inline-flex h-(--merino-switch-h) w-(--merino-switch-w) shrink-0 cursor-pointer select-none items-center rounded-round border border-(--merino-control-edge) p-0.5",
        "bg-fill-hover data-checked:bg-track-on",
        "transition-[background-color,border-color,box-shadow] duration-(--merino-dur-fast) ease-(--merino-ease-standard)",
        "pointer-coarse:before:absolute pointer-coarse:before:inset-x-0 pointer-coarse:before:-inset-y-3 pointer-coarse:before:content-['']",
        "data-disabled:cursor-not-allowed data-disabled:bg-fill data-disabled:data-checked:bg-surface-active",
        className,
      )}
      {...props}
    >
      <BaseSwitch.Thumb
        data-slot="switch-thumb"
        className={cn(
          // The border is unseen; forced colours paint it, and the dot would vanish without it.
          "block h-[calc(var(--merino-switch-h)-6px)] w-[calc(var(--merino-switch-h)-6px)] rounded-round border border-transparent",
          // Off, a small dot; on, the whole box turns white.
          "scale-(--merino-thumb-rest-scale) bg-border-control data-checked:scale-none data-checked:bg-thumb-on data-checked:shadow-(--merino-thumb-shadow)",
          "[transition:translate_var(--merino-spring-toggle),scale_var(--merino-spring-toggle),width_var(--merino-spring-toggle)]",
          // Pressed, the dot widens towards where it will go.
          "group-active/switch:not-data-disabled:w-[calc(var(--merino-switch-h)-6px+var(--merino-thumb-stretch))]",
          "data-checked:translate-x-[calc(var(--merino-switch-w)-var(--merino-switch-h))]",
          // Not rtl:, which also matches a left-to-right part of a right-to-left page and, in a build for
          // older browsers, a page in Hebrew or Arabic that is laid out from left to right.
          "[[dir=rtl]_&:not([dir=rtl]_[dir=ltr]_*)]:data-checked:-translate-x-[calc(var(--merino-switch-w)-var(--merino-switch-h))]",
          "group-active/switch:data-checked:not-data-disabled:translate-x-[calc(var(--merino-switch-w)-var(--merino-switch-h)-var(--merino-thumb-stretch))]",
          "[[dir=rtl]_&:not([dir=rtl]_[dir=ltr]_*)]:group-active/switch:data-checked:not-data-disabled:-translate-x-[calc(var(--merino-switch-w)-var(--merino-switch-h)-var(--merino-thumb-stretch))]",
          "data-disabled:bg-fg-disabled data-disabled:data-checked:bg-(--merino-thumb-disabled-on,var(--merino-surface)) data-disabled:shadow-none",
        )}
      />
    </BaseSwitch.Root>
  );

  if (label === undefined && description === undefined) return control;

  return (
    <div data-slot="switch-field" className="inline-flex items-start gap-(--merino-gap-inline)">
      {control}
      <span className="flex flex-col gap-0.5">
        {label ? (
          <label
            data-slot="switch-label"
            htmlFor={controlId}
            className="cursor-pointer text-(length:--merino-label-size) leading-(--merino-switch-h) font-(--merino-label-weight) text-fg"
          >
            {label}
          </label>
        ) : null}
        {description ? (
          <span
            id={descriptionId}
            data-slot="switch-description"
            className="text-ui-sm text-fg-muted"
          >
            {description}
          </span>
        ) : null}
      </span>
    </div>
  );
}
