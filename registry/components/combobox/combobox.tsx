"use client";

import {
  useId,
  useRef,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
  type Ref,
} from "react";
import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { Field } from "@base-ui/react/field";
import {
  cn,
  lineDirection,
  moveCaretToEdge,
  type ControlSize,
  takeOpenerSurface,
} from "@merino-ui/core";

export interface ComboboxOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface ComboboxProps extends Omit<
  BaseCombobox.Input.Props,
  "className" | "style" | "ref" | "render" | "children" | "value" | "defaultValue" | "size"
> {
  /** Visible label. Required: a control with no name fails assistive technology. */
  label: ReactNode;
  /** The choices. Typing filters them by label. */
  options: ReadonlyArray<ComboboxOption>;
  /** Shown in the list when the typed text matches nothing. */
  emptyMessage?: string;
  /** Name of the button that opens the list. Defaults to "Show options". */
  showOptionsLabel?: string;
  description?: ReactNode;
  /** Error message. A message marks the field invalid and is linked through aria-describedby. */
  error?: ReactNode;
  invalid?: boolean;
  size?: ControlSize;
  /** Controlled value. Use null for no choice. */
  value?: string | null;
  /** Initial value of an uncontrolled combobox. */
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  name?: string;
  required?: boolean;
  /** Where the list mounts. Pass an element inside a themed subtree to inherit its theme. */
  container?: ComponentProps<typeof BaseCombobox.Portal>["container"];
  className?: string;
  style?: CSSProperties;
  /** The root element. Use inputRef for the text input. */
  ref?: Ref<HTMLDivElement>;
  inputRef?: Ref<HTMLInputElement>;
  /** Renders the root as another element. */
  render?: Field.Root.Props["render"];
}

/**
 * The height sits on the bordered control, as on Select's trigger and Text field's input, so the
 * three line up at every size; on the inner input the border would add 2 px.
 */
const sizeClass: Record<ControlSize, { control: string; input: string }> = {
  sm: { control: "h-(--merino-control-h-sm)", input: "ps-(--merino-control-px-sm)" },
  md: { control: "h-(--merino-control-h-md)", input: "ps-(--merino-control-px-md)" },
  lg: { control: "h-(--merino-control-h-lg)", input: "ps-(--merino-control-px-lg)" },
};

export function Combobox({
  label,
  options,
  emptyMessage = "No results found.",
  showOptionsLabel = "Show options",
  description,
  error,
  invalid,
  size = "md",
  value,
  defaultValue,
  onValueChange,
  open,
  defaultOpen,
  onOpenChange,
  name,
  required,
  disabled,
  container,
  className,
  style,
  ref,
  inputRef,
  render,
  onKeyDown,
  ...inputProps
}: ComboboxProps) {
  const triggerId = useId();
  const controlRef = useRef<HTMLDivElement>(null);
  const isInvalid = invalid || (error !== undefined && error !== null && error !== false);
  const find = (v: string | null | undefined) =>
    v === undefined ? undefined : (options.find((o) => o.value === v) ?? null);
  return (
    <Field.Root
      ref={ref}
      render={render}
      data-slot="combobox"
      data-size={size}
      data-state={isInvalid ? "invalid" : "default"}
      name={name}
      disabled={disabled}
      invalid={isInvalid || undefined}
      style={style}
      className={cn("flex w-full flex-col gap-1.5", className)}
    >
      <Field.Label
        data-slot="combobox-label"
        className="text-(length:--merino-label-size) font-(--merino-label-weight) text-fg data-disabled:text-fg-disabled font-(family-name:--merino-label-font) [text-transform:var(--merino-label-case)] tracking-(--merino-label-tracking)"
      >
        {label}
      </Field.Label>
      <BaseCombobox.Root
        items={options}
        value={find(value)}
        defaultValue={find(defaultValue)}
        onValueChange={(next) => onValueChange?.(next?.value ?? null)}
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange ? (next) => onOpenChange(next) : undefined}
        modal
        name={name}
        required={required}
        disabled={disabled}
      >
        <div
          ref={controlRef}
          data-slot="combobox-control"
          className={cn(
            "relative flex w-full items-center rounded-control border border-(--merino-field-border) bg-(--merino-field-bg) shadow-(--merino-field-shadow)",
            "transition-[border-color,box-shadow,background-color] duration-(--merino-dur-fast) ease-(--merino-ease-standard)",
            "hover:[--merino-field-border:var(--merino-border-control)] has-[[data-invalid]]:border-(--merino-danger-mark,var(--merino-danger)) has-[[data-disabled]]:border-(--merino-control-edge) has-[[data-disabled]]:bg-fill has-[[data-disabled]]:shadow-none",
            "has-[:focus-visible]:border-ring has-[:focus-visible]:shadow-(--merino-focus-ring-field)",
            "pointer-coarse:min-h-(--merino-hit-min)",
            sizeClass[size].control,
          )}
        >
          <BaseCombobox.Input
            ref={inputRef}
            data-slot="combobox-input"
            data-size={size}
            onKeyDown={(event) => {
              onKeyDown?.(event);
              moveCaretToEdge(event);
            }}
            className={cn(
              // w-full, or the width a browser gives an input keeps the field from narrowing with its column.
              "w-full min-w-0 flex-1 self-stretch bg-transparent pe-1 text-(length:--merino-field-font-size) text-fg outline-none focus-visible:shadow-none! placeholder:text-fg-muted",
              "data-disabled:cursor-not-allowed data-disabled:text-fg-disabled",
              sizeClass[size].input,
            )}
            {...inputProps}
          />
          <BaseCombobox.Trigger
            id={triggerId}
            data-slot="combobox-trigger"
            aria-labelledby={triggerId}
            aria-label={showOptionsLabel}
            className="me-1 inline-flex size-(--merino-control-h-sm) shrink-0 cursor-pointer items-center justify-center rounded-button border border-(--merino-control-edge) text-fg-muted hover:text-fg data-disabled:cursor-not-allowed data-disabled:text-fg-disabled pointer-coarse:size-(--merino-hit-min)"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              className="size-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m4 6 4 4 4-4" />
            </svg>
          </BaseCombobox.Trigger>
        </div>
        <BaseCombobox.Portal container={container}>
          <BaseCombobox.Positioner
            ref={(popup) => takeOpenerSurface(popup, controlRef)}
            sideOffset={6}
            anchor={controlRef}
            className="z-50 outline-none"
          >
            <BaseCombobox.Popup
              data-slot="combobox-popup"
              className={cn(
                "max-h-(--available-height) w-(--anchor-width) origin-(--transform-origin) overflow-y-auto rounded-menu border border-(--merino-control-edge) bg-sheet p-1 text-fg shadow-ui-float outline-none",
                "[transition:opacity_var(--merino-enter-fade)_var(--merino-ease-enter),scale_var(--merino-spring-enter)]",
                "data-starting-style:scale-(--merino-enter-scale) data-starting-style:opacity-0",
                "data-ending-style:scale-(--merino-exit-scale) data-ending-style:opacity-0",
                "data-ending-style:[transition:opacity_var(--merino-exit-fade)_var(--merino-ease-exit),scale_var(--merino-exit-fade)_var(--merino-ease-exit)]",
              )}
            >
              <BaseCombobox.Empty
                data-slot="combobox-empty"
                className="px-3 py-2 text-ui-sm text-fg-muted empty:hidden"
              >
                {/* English keeps its full stop last on a right-to-left page; Hebrew and Arabic follow the page. */}
                {emptyMessage ? (
                  <span dir={lineDirection(emptyMessage)}>{emptyMessage}</span>
                ) : null}
              </BaseCombobox.Empty>
              <BaseCombobox.List data-slot="combobox-list" className="outline-none">
                {(item: ComboboxOption) => (
                  <BaseCombobox.Item
                    key={item.value}
                    value={item}
                    disabled={item.disabled}
                    data-slot="combobox-item"
                    className={cn(
                      "grid cursor-default grid-cols-[1rem_1fr] items-center gap-2 rounded-menu-item py-2 pe-3 ps-2 text-ui-base text-fg outline-none select-none",
                      "data-highlighted:bg-fill data-highlighted:hover:bg-(--merino-menu-item-hover) forced-colors:data-highlighted:outline-2 forced-colors:data-highlighted:outline-solid forced-colors:data-highlighted:-outline-offset-2 forced-colors:data-highlighted:outline-[Highlight] data-disabled:text-fg-disabled",
                      "pointer-coarse:min-h-(--merino-hit-min)",
                    )}
                  >
                    <BaseCombobox.ItemIndicator className="col-start-1 text-accent-text">
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 16 16"
                        className="size-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.75"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="m3.5 8.5 3 3 6-7" />
                      </svg>
                    </BaseCombobox.ItemIndicator>
                    <span className="col-start-2">{item.label}</span>
                  </BaseCombobox.Item>
                )}
              </BaseCombobox.List>
            </BaseCombobox.Popup>
          </BaseCombobox.Positioner>
        </BaseCombobox.Portal>
      </BaseCombobox.Root>
      {description ? (
        <Field.Description data-slot="combobox-description" className="text-ui-sm text-fg-muted">
          {description}
        </Field.Description>
      ) : null}
      <Field.Error
        match={isInvalid ? true : undefined}
        data-slot="combobox-error"
        className="text-ui-sm text-danger-text transition-opacity duration-(--merino-enter-fade) ease-(--merino-ease-enter) data-starting-style:opacity-0"
      >
        {error}
      </Field.Error>
    </Field.Root>
  );
}
