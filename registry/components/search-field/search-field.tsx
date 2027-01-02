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
import { Button } from "@base-ui/react/button";
import { Field } from "@base-ui/react/field";
import { cn, type ControlSize } from "@merino-ui/core";
import { Kbd } from "../kbd/kbd";

export interface SearchFieldProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "size" | "className" | "style" | "value" | "defaultValue" | "onChange" | "ref" | "type"
> {
  /** Name of the field for assistive technology. Hidden from sight unless showLabel is set. */
  label: ReactNode;
  /** Draws the label above the field. */
  showLabel?: boolean;
  /** Help text under the field, linked with aria-describedby. */
  description?: ReactNode;
  size?: ControlSize;
  /** Controlled value. */
  value?: string;
  /** Initial value of an uncontrolled field. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Called after the clear button empties the field. */
  onClear?: () => void;
  /** Name of the clear button. */
  clearLabel?: string;
  /**
   * A key that focuses the field from anywhere on the page, such as "/". It is shown as a key hint
   * while the field is empty. Ignored while a person is typing in another field.
   */
  shortcut?: string;
  className?: string;
  style?: CSSProperties;
  /** The root element. Use inputRef for the input. */
  ref?: Ref<HTMLDivElement>;
  inputRef?: Ref<HTMLInputElement>;
  /** Renders the root as another element. */
  render?: Field.Root.Props["render"];
}

const sizeClass: Record<ControlSize, string> = {
  sm: "h-(--merino-control-h-sm) ps-8 pe-8",
  md: "h-(--merino-control-h-md) ps-9 pe-9",
  lg: "h-(--merino-control-h-lg) ps-10 pe-10",
};

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName);
}

export function SearchField({
  label,
  showLabel = false,
  description,
  size = "md",
  value,
  defaultValue,
  onValueChange,
  onClear,
  clearLabel = "Clear search",
  shortcut,
  disabled,
  name,
  className,
  style,
  ref,
  inputRef,
  render,
  ...inputProps
}: SearchFieldProps) {
  const [inner, setInner] = useState(defaultValue ?? "");
  const current = value ?? inner;
  const control = useRef<HTMLDivElement>(null);
  const focusInput = () => control.current?.querySelector("input")?.focus();

  useEffect(() => {
    if (!shortcut || disabled) return;
    const focusOnKey = (event: KeyboardEvent) => {
      if (event.key !== shortcut || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.defaultPrevented || isTypingTarget(event.target)) return;
      event.preventDefault();
      control.current?.querySelector("input")?.focus();
    };
    document.addEventListener("keydown", focusOnKey);
    return () => document.removeEventListener("keydown", focusOnKey);
  }, [shortcut, disabled]);

  const change = (next: string) => {
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  };

  return (
    <Field.Root
      ref={ref}
      render={render}
      data-slot="search-field"
      data-size={size}
      data-state={current === "" ? "empty" : "filled"}
      name={name}
      disabled={disabled}
      style={style}
      className={cn("flex w-full flex-col gap-1.5", className)}
    >
      <Field.Label
        data-slot="search-field-label"
        className={
          showLabel
            ? "text-(length:--merino-label-size) font-(--merino-label-weight) text-fg data-disabled:text-fg-disabled font-(family-name:--merino-label-font) [text-transform:var(--merino-label-case)] tracking-(--merino-label-tracking)"
            : "sr-only"
        }
      >
        {label}
      </Field.Label>
      <div ref={control} data-slot="search-field-control" className="relative flex items-center">
        <span
          data-slot="search-field-icon"
          aria-hidden="true"
          className="pointer-events-none absolute inset-s-(--merino-control-px-sm) flex items-center text-fg-muted"
        >
          <svg
            viewBox="0 0 16 16"
            className="size-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          >
            <circle cx="7" cy="7" r="4.5" />
            <path d="m10.5 10.5 3 3" />
          </svg>
        </span>
        <Field.Control
          ref={inputRef}
          type="search"
          data-slot="field"
          data-size={size}
          value={current}
          onValueChange={(next) => change(next)}
          aria-keyshortcuts={shortcut}
          className={cn(
            "w-full min-w-0 rounded-control border border-(--merino-field-border) bg-(--merino-field-bg) text-(length:--merino-field-font-size) text-fg shadow-(--merino-field-shadow) placeholder:text-fg-muted",
            "transition-[border-color,box-shadow,background-color] duration-(--merino-dur-fast) ease-(--merino-ease-standard)",
            "hover:[--merino-field-border:var(--merino-border-control)]",
            "data-disabled:cursor-not-allowed data-disabled:border-(--merino-control-edge) data-disabled:bg-fill data-disabled:shadow-none data-disabled:text-fg-disabled",
            "pointer-coarse:min-h-(--merino-hit-min)",
            "[&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none",
            sizeClass[size],
          )}
          {...inputProps}
        />
        {current !== "" && !disabled ? (
          <Button
            data-slot="search-field-clear"
            aria-label={clearLabel}
            onClick={() => {
              change("");
              onClear?.();
              focusInput();
            }}
            className={cn(
              "absolute inset-e-1 flex size-6 cursor-pointer items-center justify-center rounded-control border border-(--merino-control-edge) text-fg-muted",
              "transition-[background-color,color] duration-(--merino-dur-fast) ease-(--merino-ease-standard)",
              "hover:bg-fill-hover hover:text-fg pointer-coarse:size-(--merino-hit-min)",
            )}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              className="size-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            >
              <path d="m4 4 8 8M12 4l-8 8" />
            </svg>
          </Button>
        ) : null}
        {shortcut && current === "" ? (
          <span
            data-slot="search-field-hint"
            aria-hidden="true"
            className="pointer-events-none absolute inset-e-(--merino-control-px-sm) flex items-center"
          >
            <Kbd>{shortcut}</Kbd>
          </span>
        ) : null}
      </div>
      {description ? (
        <Field.Description
          data-slot="search-field-description"
          className="text-ui-sm text-fg-muted"
        >
          {description}
        </Field.Description>
      ) : null}
    </Field.Root>
  );
}
