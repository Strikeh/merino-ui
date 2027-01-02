import type { ComponentProps, CSSProperties, ReactNode, Ref } from "react";
import { Field } from "@base-ui/react/field";
import { Select as BaseSelect } from "@base-ui/react/select";
import { cn, type ControlSize, takeOpenerSurface } from "@merino-ui/core";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectGroupOption {
  label: string;
  options: SelectOption[];
}

export interface SelectProps extends Omit<
  BaseSelect.Trigger.Props,
  "className" | "style" | "ref" | "render" | "children" | "value" | "defaultValue"
> {
  /** Visible label. Required: a control with no name fails assistive technology. */
  label: ReactNode;
  /** The choices: a flat list, or groups with a heading each. */
  options: ReadonlyArray<SelectOption | SelectGroupOption>;
  /** Shown while nothing is chosen. */
  placeholder?: string;
  description?: ReactNode;
  /** Error message. A message marks the field invalid and is linked through aria-describedby. */
  error?: ReactNode;
  invalid?: boolean;
  size?: ControlSize;
  /** Controlled value. Use null for no choice. */
  value?: string | null;
  /** Initial value of an uncontrolled select. */
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  name?: string;
  required?: boolean;
  /** Where the list mounts. Pass an element inside a themed subtree to inherit its theme. */
  container?: ComponentProps<typeof BaseSelect.Portal>["container"];
  className?: string;
  style?: CSSProperties;
  /** The root element. Use triggerRef for the button that opens the list. */
  ref?: Ref<HTMLDivElement>;
  triggerRef?: Ref<HTMLButtonElement>;
  /** Renders the root as another element. */
  render?: Field.Root.Props["render"];
}

const sizeClass: Record<ControlSize, string> = {
  sm: "h-(--merino-control-h-sm) px-(--merino-control-px-sm)",
  md: "h-(--merino-control-h-md) px-(--merino-control-px-md)",
  lg: "h-(--merino-control-h-lg) px-(--merino-control-px-lg)",
};

function isGroup(entry: SelectOption | SelectGroupOption): entry is SelectGroupOption {
  return "options" in entry;
}

function Chevron() {
  return (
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
  );
}

function Option({ option }: { option: SelectOption }) {
  return (
    <BaseSelect.Item
      value={option.value}
      label={option.label}
      disabled={option.disabled}
      data-slot="select-item"
      className={cn(
        "grid cursor-default grid-cols-[1rem_1fr] items-center gap-2 rounded-menu-item py-2 pe-3 ps-2 text-ui-base text-fg outline-none select-none focus-visible:shadow-none!",
        "data-highlighted:bg-fill data-highlighted:hover:bg-(--merino-menu-item-hover) forced-colors:data-highlighted:outline-2 forced-colors:data-highlighted:outline-solid forced-colors:data-highlighted:-outline-offset-2 forced-colors:data-highlighted:outline-[Highlight] data-disabled:text-fg-disabled",
        "pointer-coarse:min-h-(--merino-hit-min)",
      )}
    >
      <BaseSelect.ItemIndicator
        data-slot="select-item-indicator"
        className="col-start-1 text-accent-text"
      >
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
      </BaseSelect.ItemIndicator>
      <BaseSelect.ItemText className="col-start-2">{option.label}</BaseSelect.ItemText>
    </BaseSelect.Item>
  );
}

export function Select({
  label,
  options,
  placeholder = "Select an option",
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
  triggerRef,
  render,
  ...triggerProps
}: SelectProps) {
  const isInvalid = invalid || (error !== undefined && error !== null && error !== false);
  const items = options.flatMap((entry) => (isGroup(entry) ? entry.options : [entry]));
  return (
    <Field.Root
      ref={ref}
      render={render}
      data-slot="select"
      data-size={size}
      data-state={isInvalid ? "invalid" : "default"}
      name={name}
      disabled={disabled}
      invalid={isInvalid || undefined}
      style={style}
      className={cn("flex w-full flex-col gap-1.5", className)}
    >
      <Field.Label
        data-slot="select-label"
        className="text-(length:--merino-label-size) font-(--merino-label-weight) text-fg data-disabled:text-fg-disabled font-(family-name:--merino-label-font) [text-transform:var(--merino-label-case)] tracking-(--merino-label-tracking)"
      >
        {label}
      </Field.Label>
      <BaseSelect.Root
        items={items}
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange ? (next) => onValueChange(next) : undefined}
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange ? (next) => onOpenChange(next) : undefined}
        name={name}
        required={required}
        disabled={disabled}
      >
        <BaseSelect.Trigger
          ref={triggerRef}
          data-slot="select-trigger"
          data-size={size}
          className={cn(
            "flex w-full min-w-0 cursor-pointer items-center justify-between gap-2 rounded-control border border-(--merino-field-border) bg-(--merino-field-bg) text-start text-(length:--merino-field-font-size) text-fg shadow-(--merino-field-shadow)",
            "transition-[border-color,box-shadow,background-color] duration-(--merino-dur-fast) ease-(--merino-ease-standard)",
            "hover:[--merino-field-border:var(--merino-border-control)] data-popup-open:[--merino-field-border:var(--merino-border-control)] data-invalid:border-(--merino-danger-mark,var(--merino-danger))",
            "data-disabled:cursor-not-allowed data-disabled:border-(--merino-control-edge) data-disabled:bg-fill data-disabled:shadow-none data-disabled:text-fg-disabled",
            "pointer-coarse:min-h-(--merino-hit-min)",
            sizeClass[size],
          )}
          {...triggerProps}
        >
          <BaseSelect.Value
            data-slot="select-value"
            placeholder={placeholder}
            className="truncate data-placeholder:text-fg-muted"
          />
          <BaseSelect.Icon data-slot="select-icon" className="shrink-0 text-fg-muted">
            <Chevron />
          </BaseSelect.Icon>
        </BaseSelect.Trigger>
        <BaseSelect.Portal container={container}>
          <BaseSelect.Positioner
            ref={takeOpenerSurface}
            sideOffset={6}
            alignItemWithTrigger={false}
            className="z-50 outline-none"
            data-slot="select-positioner"
          >
            <BaseSelect.Popup
              data-slot="select-popup"
              className={cn(
                "max-h-(--available-height) min-w-(--anchor-width) origin-(--transform-origin) overflow-y-auto rounded-menu border border-(--merino-control-edge) bg-sheet p-1 text-fg shadow-ui-float outline-none",
                "[transition:opacity_var(--merino-enter-fade)_var(--merino-ease-enter),scale_var(--merino-spring-enter)]",
                "data-starting-style:scale-(--merino-enter-scale) data-starting-style:opacity-0",
                "data-ending-style:scale-(--merino-exit-scale) data-ending-style:opacity-0",
                "data-ending-style:[transition:opacity_var(--merino-exit-fade)_var(--merino-ease-exit),scale_var(--merino-exit-fade)_var(--merino-ease-exit)]",
              )}
            >
              <BaseSelect.List data-slot="select-list" className="outline-none">
                {options.map((entry) =>
                  isGroup(entry) ? (
                    <BaseSelect.Group key={entry.label} data-slot="select-group">
                      <BaseSelect.GroupLabel
                        data-slot="select-group-label"
                        className="px-2 py-1.5 text-ui-xs font-(--merino-label-weight) text-fg-muted"
                      >
                        {entry.label}
                      </BaseSelect.GroupLabel>
                      {entry.options.map((option) => (
                        <Option key={option.value} option={option} />
                      ))}
                    </BaseSelect.Group>
                  ) : (
                    <Option key={entry.value} option={entry} />
                  ),
                )}
              </BaseSelect.List>
            </BaseSelect.Popup>
          </BaseSelect.Positioner>
        </BaseSelect.Portal>
      </BaseSelect.Root>
      {description ? (
        <Field.Description data-slot="select-description" className="text-ui-sm text-fg-muted">
          {description}
        </Field.Description>
      ) : null}
      <Field.Error
        match={isInvalid ? true : undefined}
        data-slot="select-error"
        className="text-ui-sm text-danger-text transition-opacity duration-(--merino-enter-fade) ease-(--merino-ease-enter) data-starting-style:opacity-0"
      >
        {error}
      </Field.Error>
    </Field.Root>
  );
}
