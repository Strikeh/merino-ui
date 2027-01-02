"use client";

import type { CSSProperties, ReactNode, Ref } from "react";
import { Button as BaseButton } from "@base-ui/react/button";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "@merino-ui/core";

export type TagTone = "neutral" | "accent" | "success" | "warning" | "danger" | "info";
export type TagSize = "sm" | "md";

export interface TagProps extends Omit<
  useRender.ComponentProps<"span">,
  "className" | "style" | "ref"
> {
  /** Colour of the dot before the label. */
  tone?: TagTone;
  /** Shows a dot in the tone's colour before the label. */
  dot?: boolean;
  size?: TagSize;
  /** Shows a remove button that calls this. Move focus to a neighbour or the input afterwards. */
  onRemove?: () => void;
  /** Name of the remove button. Defaults to "Remove" and the label, such as "Remove Design". */
  removeLabel?: string;
  /** Turns off the remove button. */
  disabled?: boolean;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLElement>;
}

const dotClass: Record<TagTone, string> = {
  neutral: "bg-fg-subtle",
  accent: "bg-track-on",
  success: "bg-(--merino-success-mark,var(--merino-success))",
  warning: "bg-(--merino-warning-mark,var(--merino-warning))",
  danger: "bg-(--merino-danger-mark,var(--merino-danger))",
  info: "bg-(--merino-info-mark,var(--merino-info))",
};

const sizeClass: Record<TagSize, string> = {
  sm: "h-6 gap-1 ps-2 text-ui-xs",
  md: "h-7 gap-1.5 ps-2.5 text-ui-sm",
};

function textOf(node: ReactNode): string | undefined {
  if (typeof node === "string" || typeof node === "number") return String(node);
  return undefined;
}

function CrossIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="size-3.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    >
      <path d="m4.5 4.5 7 7M11.5 4.5l-7 7" />
    </svg>
  );
}

/** A label for a person, topic or filter, with an optional dot and a remove button named for it. */
export function Tag({
  tone = "neutral",
  dot = false,
  size = "md",
  onRemove,
  removeLabel,
  disabled = false,
  className,
  style,
  render,
  children,
  ref,
  ...props
}: TagProps) {
  const label = textOf(children);
  const removable = onRemove !== undefined;
  const hooks: Record<`data-${string}`, string | undefined> = {
    "data-slot": "tag",
    "data-tone": tone,
    "data-size": size,
    "data-disabled": disabled ? "" : undefined,
  };
  return useRender({
    defaultTagName: "span",
    render,
    ref,
    props: mergeProps<"span">(
      {
        ...hooks,
        style,
        className: cn(
          "inline-flex w-fit max-w-full shrink-0 items-center rounded-[min(var(--merino-radius-button),var(--merino-radius-round))] border border-(--merino-control-edge) bg-fill font-(--merino-label-weight) whitespace-nowrap text-fg",
          sizeClass[size],
          removable ? "pe-0.5" : size === "sm" ? "pe-2" : "pe-2.5",
          // Disabled dims to muted text, not the disabled colour, so the label stays readable.
          disabled && "text-fg-muted",
          className,
        ),
        children: (
          <>
            {dot ? (
              <span
                aria-hidden="true"
                data-slot="tag-dot"
                className={cn("size-2 shrink-0 rounded-full", dotClass[tone])}
              />
            ) : null}
            <span data-slot="tag-label" className="truncate">
              {children}
            </span>
            {removable ? (
              <BaseButton
                data-slot="tag-remove"
                aria-label={removeLabel ?? (label ? `Remove ${label}` : "Remove")}
                disabled={disabled}
                onClick={() => onRemove()}
                className={cn(
                  "relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-checkbox text-fg-muted",
                  size === "sm" ? "size-5" : "size-6",
                  "transition-colors duration-(--merino-dur-fast) ease-(--merino-ease-standard) hover:bg-surface-hover hover:text-fg active:bg-surface-active",
                  "data-disabled:cursor-not-allowed data-disabled:text-fg-disabled data-disabled:hover:bg-transparent",
                  "pointer-coarse:after:absolute pointer-coarse:after:-inset-3 pointer-coarse:after:content-['']",
                )}
              >
                <CrossIcon />
              </BaseButton>
            ) : null}
          </>
        ),
      },
      props,
    ),
  });
}
