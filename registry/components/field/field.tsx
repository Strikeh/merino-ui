"use client";

import {
  useId,
  type CSSProperties,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";
import { Field as BaseField } from "@base-ui/react/field";
import { Fieldset } from "@base-ui/react/fieldset";
import { cn } from "@merino-ui/core";

export interface FieldProps extends Omit<
  HTMLAttributes<HTMLElement>,
  "className" | "style" | "children" | "defaultValue"
> {
  /** Visible name of the control or the group. Required: a field with no name fails assistive technology. */
  label: ReactNode;
  /** Help text under the control, linked with aria-describedby. */
  description?: ReactNode;
  /** Error message, such as "Pick at least one." A message marks the field invalid and is linked with aria-describedby. */
  error?: ReactNode;
  /** Marks the field invalid without a message. */
  invalid?: boolean;
  /** Adds a required mark to the label. It does not make the control required: set that on the control. */
  required?: boolean;
  /** Turns off every control inside, as a disabled fieldset does. */
  disabled?: boolean;
  /**
   * Names a group of controls with a legend instead of one control with a label. Use it for
   * checkboxes, radios and any set that has no single input to point a label at.
   */
  group?: boolean;
  /** Identifies the field when a form is submitted. Used by a single control, not a group. */
  name?: string;
  /** The control, or the controls of a group. */
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
  /** The root element: a div for one control, a fieldset for a group. */
  ref?: Ref<HTMLElement>;
  /** Renders the root as another element. */
  render?: ReactElement;
}

const labelClass =
  "text-(length:--merino-label-size) font-(--merino-label-weight) text-fg data-disabled:text-fg-disabled font-(family-name:--merino-label-font) [text-transform:var(--merino-label-case)] tracking-(--merino-label-tracking)";
const hintClass = "text-ui-sm text-fg-muted";
const groupErrorClass = "text-ui-sm text-danger-text";
const errorClass = cn(
  groupErrorClass,
  "transition-opacity duration-(--merino-enter-fade) ease-(--merino-ease-enter) data-starting-style:opacity-0",
);

function RequiredMark() {
  return (
    <span data-slot="field-required" aria-hidden="true" className="ms-0.5 text-danger-text">
      *
    </span>
  );
}

/**
 * Gives any control or group of controls a label, a hint and an error. A Base UI control inside, such
 * as a number field or a select, finds the label and messages on its own; a custom element joins
 * through `FieldControl`. With `group`, the label becomes the legend of a fieldset.
 */
export function Field({
  label,
  description,
  error,
  invalid,
  required,
  disabled,
  group,
  name,
  children,
  className,
  style,
  ref,
  render,
  ...rest
}: FieldProps) {
  const hasError = error !== undefined && error !== null && error !== false;
  const isInvalid = invalid || hasError;
  const id = useId();
  const descriptionId = `${id}-description`;
  const errorId = `${id}-error`;

  if (group) {
    const describedBy =
      [description ? descriptionId : null, hasError ? errorId : null].filter(Boolean).join(" ") ||
      undefined;
    return (
      <Fieldset.Root
        {...rest}
        ref={ref}
        render={render}
        data-slot="field"
        data-group=""
        data-state={isInvalid ? "invalid" : "default"}
        disabled={disabled}
        aria-describedby={describedBy}
        style={style}
        className={cn("m-0 flex w-full min-w-0 flex-col gap-1.5 border-0 p-0", className)}
      >
        <Fieldset.Legend data-slot="field-label" className={cn(labelClass, "p-0")}>
          {label}
          {required ? <RequiredMark /> : null}
        </Fieldset.Legend>
        {children}
        {description ? (
          <p id={descriptionId} data-slot="field-description" className={hintClass}>
            {description}
          </p>
        ) : null}
        {hasError ? (
          <p id={errorId} data-slot="field-error" className={groupErrorClass}>
            {error}
          </p>
        ) : null}
      </Fieldset.Root>
    );
  }

  return (
    <BaseField.Root
      {...rest}
      ref={ref as Ref<HTMLDivElement>}
      render={render}
      data-slot="field"
      data-state={isInvalid ? "invalid" : "default"}
      name={name}
      disabled={disabled}
      invalid={isInvalid || undefined}
      style={style}
      className={cn("flex w-full flex-col gap-1.5", className)}
    >
      <BaseField.Label data-slot="field-label" className={labelClass}>
        {label}
        {required ? <RequiredMark /> : null}
      </BaseField.Label>
      {children}
      {description ? (
        <BaseField.Description data-slot="field-description" className={hintClass}>
          {description}
        </BaseField.Description>
      ) : null}
      <BaseField.Error
        match={isInvalid ? true : undefined}
        data-slot="field-error"
        className={errorClass}
      >
        {error}
      </BaseField.Error>
    </BaseField.Root>
  );
}

/**
 * Joins a custom element to the nearest Field: it takes the label's name and the hint and error as
 * its description. Pass the element through `render`, such as a native input or your own control.
 */
export function FieldControl(props: BaseField.Control.Props) {
  return <BaseField.Control data-slot="field-control" {...props} />;
}
