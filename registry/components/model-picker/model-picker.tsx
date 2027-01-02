"use client";

import type { ComponentProps, CSSProperties, HTMLAttributes, Ref } from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { Select } from "@base-ui/react/select";
import { useRender } from "@base-ui/react/use-render";
import { cn, useControllableState, takeOpenerSurface } from "@merino-ui/core";

export interface Model {
  /** Your own id for the model; it is what onValueChange reports. */
  id: string;
  name: string;
  /** One line on what the model is good at. */
  note: string;
  /** A short word beside the name, such as "New". */
  tag?: string;
  disabled?: boolean;
}

export type Effort = "low" | "medium" | "high";

export interface ModelPickerProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  models: Model[];
  /** Controlled model id. */
  value?: string;
  /** Initial model id. Defaults to the first model. */
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  /** Controlled effort. Giving effort or defaultEffort shows the effort control. */
  effort?: Effort;
  defaultEffort?: Effort;
  onEffortChange?: (effort: Effort) => void;
  /** Names the model button for assistive technology. */
  label?: string;
  /** Names the effort control. */
  effortLabel?: string;
  /** The three efforts, for another language. */
  effortLabels?: Partial<Record<Effort, string>>;
  disabled?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Where the list mounts. Pass an element inside a themed subtree to inherit its theme. */
  container?: ComponentProps<typeof Select.Portal>["container"];
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
  /** Renders the root as another element. */
  render?: useRender.RenderProp;
}

const efforts: Effort[] = ["low", "medium", "high"];
const defaultEffortLabels: Record<Effort, string> = { low: "Low", medium: "Medium", high: "High" };

const tagClass =
  "shrink-0 rounded-round border border-(--merino-control-edge) bg-fill px-1.5 text-ui-xs leading-4 text-fg-muted";

/** Chooses a model from a list with a note for each, and how much effort it puts in. */
export function ModelPicker({
  models,
  value: valueProp,
  defaultValue = models[0]?.id ?? "",
  onValueChange,
  effort: effortProp,
  defaultEffort,
  onEffortChange,
  label = "Model",
  effortLabel = "Effort",
  effortLabels: effortLabelsProp,
  disabled = false,
  open,
  defaultOpen,
  onOpenChange,
  container,
  className,
  style,
  ref,
  render,
  ...props
}: ModelPickerProps) {
  const [value, setValue] = useControllableState({
    value: valueProp,
    defaultValue,
    onChange: onValueChange,
  });
  const [effort, setEffort] = useControllableState<Effort>({
    value: effortProp,
    defaultValue: defaultEffort ?? "medium",
    onChange: onEffortChange,
  });
  const effortLabels = { ...defaultEffortLabels, ...effortLabelsProp };
  const withEffort = effortProp !== undefined || defaultEffort !== undefined;
  const marks: Record<`data-${string}`, string> = { "data-slot": "model-picker" };

  return useRender({
    defaultTagName: "div",
    render,
    ref,
    props: mergeProps<"div">(
      {
        ...marks,
        style,
        className: cn("flex w-fit max-w-full flex-wrap items-center gap-1.5", className),
        children: (
          <>
            <Select.Root
              items={models.map((model) => ({ value: model.id, label: model.name }))}
              value={value}
              onValueChange={(next) => {
                if (next !== null) setValue(next);
              }}
              disabled={disabled}
              open={open}
              defaultOpen={defaultOpen}
              onOpenChange={onOpenChange ? (next) => onOpenChange(next) : undefined}
            >
              <Select.Trigger
                data-slot="model-picker-trigger"
                aria-label={label}
                className={cn(
                  "inline-flex h-(--merino-control-h-sm) max-w-full min-w-0 cursor-pointer items-center gap-1.5 rounded-control border border-(--merino-control-edge) bg-fill px-(--merino-control-px-sm) text-ui-sm text-fg",
                  "transition-[background-color] duration-(--merino-dur-fast) ease-(--merino-ease-standard) hover:bg-fill-hover data-popup-open:bg-fill-hover",
                  "data-disabled:cursor-not-allowed data-disabled:border-(--merino-control-edge) data-disabled:bg-fill data-disabled:shadow-none data-disabled:text-fg-disabled",
                  "pointer-coarse:min-h-(--merino-hit-min)",
                )}
              >
                <Select.Value data-slot="model-picker-value" className="truncate" />
                <Select.Icon className="shrink-0 text-fg-muted">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 16 16"
                    className="size-3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="m4 6 4 4 4-4" />
                  </svg>
                </Select.Icon>
              </Select.Trigger>
              <Select.Portal container={container}>
                <Select.Positioner
                  ref={takeOpenerSurface}
                  sideOffset={6}
                  align="start"
                  alignItemWithTrigger={false}
                  className="z-50 outline-none"
                >
                  <Select.Popup
                    data-slot="model-picker-popup"
                    className={cn(
                      "max-h-(--available-height) w-72 max-w-(--available-width) origin-(--transform-origin) overflow-y-auto rounded-menu border border-(--merino-control-edge) bg-sheet p-1 text-fg shadow-ui-float outline-none",
                      "[transition:opacity_var(--merino-enter-fade)_var(--merino-ease-enter),scale_var(--merino-spring-enter)]",
                      "data-starting-style:scale-(--merino-enter-scale) data-starting-style:opacity-0",
                      "data-ending-style:scale-(--merino-exit-scale) data-ending-style:opacity-0",
                      "data-ending-style:[transition:opacity_var(--merino-exit-fade)_var(--merino-ease-exit),scale_var(--merino-exit-fade)_var(--merino-ease-exit)]",
                    )}
                  >
                    <Select.List className="outline-none">
                      {models.map((model) => (
                        <Select.Item
                          key={model.id}
                          value={model.id}
                          label={model.name}
                          disabled={model.disabled}
                          data-slot="model-picker-item"
                          className="grid cursor-default grid-cols-[1rem_1fr] gap-x-2 rounded-menu-item py-2 pe-3 ps-2 outline-none select-none focus-visible:shadow-none! data-disabled:text-fg-disabled data-highlighted:bg-fill data-highlighted:hover:bg-(--merino-menu-item-hover) forced-colors:data-highlighted:outline-2 forced-colors:data-highlighted:outline-solid forced-colors:data-highlighted:-outline-offset-2 forced-colors:data-highlighted:outline-[Highlight] pointer-coarse:min-h-(--merino-hit-min)"
                        >
                          <Select.ItemIndicator className="col-start-1 row-start-1 mt-0.5 text-accent-text">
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
                          </Select.ItemIndicator>
                          <span className="col-start-2 flex min-w-0 items-center gap-2">
                            <Select.ItemText className="truncate text-ui-base">
                              {model.name}
                            </Select.ItemText>
                            {model.tag ? <span className={tagClass}>{model.tag}</span> : null}
                          </span>
                          <span
                            data-slot="model-picker-note"
                            className="col-start-2 truncate text-ui-sm text-fg-muted"
                          >
                            {model.note}
                          </span>
                        </Select.Item>
                      ))}
                    </Select.List>
                  </Select.Popup>
                </Select.Positioner>
              </Select.Portal>
            </Select.Root>
            {withEffort ? (
              <RadioGroup
                data-slot="model-picker-effort"
                aria-label={effortLabel}
                value={effort}
                onValueChange={(next) => setEffort(next)}
                disabled={disabled}
                className="inline-flex h-(--merino-control-h-sm) items-center rounded-control border border-(--merino-control-edge) bg-fill p-0.5 pointer-coarse:h-auto"
              >
                {efforts.map((option) => (
                  <Radio.Root
                    key={option}
                    value={option}
                    className="inline-flex h-full cursor-pointer select-none items-center rounded-piece border border-(--merino-control-edge) px-[7px] text-ui-xs text-fg-muted transition-colors duration-(--merino-dur-fast) ease-(--merino-ease-standard) hover:text-fg data-checked:bg-piece data-checked:text-fg data-checked:shadow-ui-lift forced-colors:data-checked:forced-color-adjust-none forced-colors:data-checked:border-[Highlight]! forced-colors:data-checked:bg-[Highlight]! forced-colors:data-checked:text-[HighlightText]! forced-colors:data-checked:focus-visible:outline-2! forced-colors:data-checked:focus-visible:-outline-offset-4! forced-colors:data-checked:focus-visible:outline-[HighlightText]! data-disabled:cursor-not-allowed data-disabled:text-fg-disabled pointer-coarse:min-h-(--merino-hit-min)"
                  >
                    {effortLabels[option]}
                  </Radio.Root>
                ))}
              </RadioGroup>
            ) : null}
          </>
        ),
      },
      props,
    ),
  });
}
