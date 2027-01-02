"use client";

import type { CSSProperties, ReactNode, Ref } from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "@merino-ui/core";

export type BadgeTone = "neutral" | "accent" | "success" | "warning" | "danger" | "info";
export type BadgeVariant = "subtle" | "solid" | "outline";
export type BadgeSize = "sm" | "md";
export type BadgeStatus =
  "draft" | "review" | "running" | "pending" | "done" | "paused" | "attention" | "failed";
export type BadgeHue =
  "azure" | "glacier" | "cobalt" | "iris" | "heather" | "rose" | "ember" | "meadow" | "jade";

// Filled 16-unit drawings with real even-odd cut-outs, so they read on every fill. Each status has
// its own outline, which tells them apart without colour.
const statusLook: Record<BadgeStatus, { tone: BadgeTone; path: string }> = {
  draft: {
    tone: "neutral",
    path: "M3 3.1A1.6 1.6 0 0 1 4.6 1.5L8.94 1.5A1.6 1.6 0 0 1 10.07 1.97L12.53 4.43A1.6 1.6 0 0 1 13 5.56L13 12.9A1.6 1.6 0 0 1 11.4 14.5L4.6 14.5A1.6 1.6 0 0 1 3 12.9ZM5.8 8.75L10.2 8.75A.75 .75 0 0 0 10.2 7.25L5.8 7.25A.75 .75 0 0 0 5.8 8.75ZM5.8 11.75L8.4 11.75A.75 .75 0 0 0 8.4 10.25L5.8 10.25A.75 .75 0 0 0 5.8 11.75Z",
  },
  review: {
    tone: "info",
    path: "M8 2.9c3.2 0 5.7 1.9 7.1 4.5a1.3 1.3 0 0 1 0 1.2c-1.4 2.6-3.9 4.5-7.1 4.5S2.3 11.2.9 8.6a1.3 1.3 0 0 1 0-1.2C2.3 4.8 4.8 2.9 8 2.9ZM5.1 8a2.9 2.9 0 1 0 5.8 0a2.9 2.9 0 1 0 -5.8 0ZM6.65 8a1.35 1.35 0 1 0 2.7 0a1.35 1.35 0 1 0 -2.7 0Z",
  },
  running: {
    tone: "accent",
    path: "M8 1.4a6.6 6.6 0 1 0 6.6 6.6 1.05 1.05 0 0 0-2.1 0A4.5 4.5 0 1 1 8 3.5a1.05 1.05 0 0 0 0-2.1Z",
  },
  pending: {
    tone: "warning",
    path: "M1.5 8a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0 -13 0ZM8.8 4.7L8.8 7.84L10.8 9.01A.8 .8 0 0 1 10 10.39L7.6 8.99A.8 .8 0 0 1 7.2 8.3L7.2 4.7A.8 .8 0 0 1 8.8 4.7Z",
  },
  done: {
    tone: "success",
    path: "M1.5 8a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0 -13 0ZM5.67 7.73L7.06 9.13L10.29 5.38A.8 .8 0 0 1 11.51 6.42L7.71 10.82A.8 .8 0 0 1 6.53 10.87L4.53 8.87A.8 .8 0 0 1 5.67 7.73Z",
  },
  paused: {
    tone: "neutral",
    path: "M1.5 8a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0 -13 0ZM5.5 5.9L5.5 10.1A.8 .8 0 0 0 7.1 10.1L7.1 5.9A.8 .8 0 0 0 5.5 5.9ZM8.9 5.9L8.9 10.1A.8 .8 0 0 0 10.5 10.1L10.5 5.9A.8 .8 0 0 0 8.9 5.9Z",
  },
  attention: {
    tone: "warning",
    path: "M6.52 3.26A1.7 1.7 0 0 1 9.48 3.26L14.19 11.67A1.7 1.7 0 0 1 12.7 14.2L3.3 14.2A1.7 1.7 0 0 1 1.81 11.67ZM7.2 5.9L7.2 8.9A.8 .8 0 0 0 8.8 8.9L8.8 5.9A.8 .8 0 0 0 7.2 5.9ZM7.1 11.5a.9 .9 0 1 0 1.8 0a.9 .9 0 1 0 -1.8 0Z",
  },
  failed: {
    tone: "danger",
    path: "M14.47 10.18A1.2 1.2 0 0 1 14.12 11.03L11.03 14.12A1.2 1.2 0 0 1 10.18 14.47L5.82 14.47A1.2 1.2 0 0 1 4.97 14.12L1.88 11.03A1.2 1.2 0 0 1 1.53 10.18L1.53 5.82A1.2 1.2 0 0 1 1.88 4.97L4.97 1.88A1.2 1.2 0 0 1 5.82 1.53L10.18 1.53A1.2 1.2 0 0 1 11.03 1.88L14.12 4.97A1.2 1.2 0 0 1 14.47 5.82ZM8 6.87L9.73 5.13A.8 .8 0 0 1 10.87 6.27L9.13 8L10.87 9.73A.8 .8 0 0 1 9.73 10.87L8 9.13L6.27 10.87A.8 .8 0 0 1 5.13 9.73L6.87 8L5.13 6.27A.8 .8 0 0 1 6.27 5.13Z",
  },
};

export interface BadgeProps extends Omit<
  useRender.ComponentProps<"span">,
  "className" | "style" | "ref"
> {
  /** Status colour. Defaults to neutral. */
  tone?: BadgeTone;
  /** Visual weight: subtle tint, solid fill or outline. Defaults to subtle. */
  variant?: BadgeVariant;
  size?: BadgeSize;
  /** A state with its own tone and icon. tone and icon override either half. */
  status?: BadgeStatus;
  /** A label colour from the accent presets, for categories rather than states. Wins over tone. */
  hue?: BadgeHue;
  /** Shows a small dot before the label, in the badge's own colour. */
  dot?: boolean;
  /** Content before the label: 14 px in md, 12 px in sm. null hides a status's icon. */
  icon?: ReactNode;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLElement>;
}

const toneClass: Record<BadgeTone, Record<BadgeVariant, string>> = {
  neutral: {
    subtle: "bg-surface-hover text-fg-muted border-transparent",
    solid: "bg-fg text-fg-inverse border-transparent",
    outline: "bg-piece text-fg-muted border-(--merino-control-edge) shadow-ui-lift",
  },
  accent: {
    subtle: "bg-accent-subtle text-accent-text border-transparent",
    solid: "bg-accent text-accent-fg border-transparent",
    outline: "bg-piece text-accent-text border-(--merino-control-edge) shadow-ui-lift",
  },
  success: {
    subtle: "bg-success-subtle text-success-text border-transparent",
    solid: "bg-success text-success-fg border-transparent",
    outline: "bg-piece text-success-text border-(--merino-control-edge) shadow-ui-lift",
  },
  warning: {
    subtle: "bg-warning-subtle text-warning-text border-transparent",
    solid: "bg-warning text-warning-fg border-transparent",
    outline: "bg-piece text-warning-text border-(--merino-control-edge) shadow-ui-lift",
  },
  danger: {
    subtle: "bg-danger-subtle text-danger-text border-transparent",
    solid: "bg-danger text-danger-fg border-transparent",
    outline: "bg-piece text-danger-text border-(--merino-control-edge) shadow-ui-lift",
  },
  info: {
    subtle: "bg-info-subtle text-info-text border-transparent",
    solid: "bg-info text-info-fg border-transparent",
    outline: "bg-piece text-info-text border-(--merino-control-edge) shadow-ui-lift",
  },
};

const sizeClass: Record<BadgeSize, string> = {
  sm: "h-5 gap-1 px-1.5 text-ui-xs",
  md: "h-6 gap-1.5 px-2 text-ui-sm",
};

// A Spinner passed as the icon brings its own size and colour, which would vanish on a solid fill.
const iconClass: Record<BadgeSize, string> = {
  sm: "[&>svg]:size-3 [&>[data-slot=spinner]>svg]:size-3",
  md: "[&>svg]:size-3.5 [&>[data-slot=spinner]>svg]:size-3.5",
};

/** A small status or count label. Render it as a link with render={<a href="…" />}. */
export function Badge({
  tone: toneProp,
  status,
  hue,
  variant = "subtle",
  size = "md",
  dot = false,
  icon: iconProp,
  className,
  style,
  render,
  children,
  ref,
  ...props
}: BadgeProps) {
  const look = status ? statusLook[status] : undefined;
  const tone = hue ? "accent" : (toneProp ?? look?.tone ?? "neutral");
  const statusIcon =
    look && !dot ? (
      <svg viewBox="0 0 16 16" fill="currentColor">
        <path fillRule="evenodd" d={look.path} />
      </svg>
    ) : null;
  const icon = iconProp === undefined ? statusIcon : iconProp;
  const hooks = {
    ...(status ? { "data-status": status } : null),
    // Re-points the accent tokens for this element alone.
    ...(hue ? { "data-accent": hue } : null),
    "data-slot": "badge",
    "data-tone": tone,
    "data-variant": variant,
    "data-size": size,
  } as Record<`data-${string}`, string>;
  return useRender({
    defaultTagName: "span",
    render,
    ref,
    props: mergeProps<"span">(
      {
        ...hooks,
        style,
        className: cn(
          "inline-flex w-fit shrink-0 items-center justify-center rounded-round border font-(--merino-label-weight) leading-none whitespace-nowrap tabular-nums",
          "transition-colors duration-(--merino-dur-fast) ease-(--merino-ease-standard)",
          // Only on a link: around a plain badge the wider target would take the presses meant for what stands beside it.
          "[a&]:pointer-coarse:relative [a&]:pointer-coarse:after:absolute [a&]:pointer-coarse:after:-inset-x-3 [a&]:pointer-coarse:after:inset-y-[min(0px,(100%_-_var(--merino-hit-min))/2)]",
          sizeClass[size],
          toneClass[tone][variant],
          // The drawing carries its own margin, so an icon sits closer to the edge than text does.
          icon && size === "md" && "ps-1.5",
          className,
        ),
        children: (
          <>
            {dot ? (
              <span
                aria-hidden="true"
                data-slot="badge-dot"
                className="size-1.5 shrink-0 rounded-full bg-current"
              />
            ) : null}
            {icon ? (
              <span
                aria-hidden="true"
                data-slot="badge-icon"
                className={cn(
                  "inline-flex shrink-0 items-center [&>[data-slot=spinner]]:text-current",
                  iconClass[size],
                )}
              >
                {icon}
              </span>
            ) : null}
            {children}
          </>
        ),
      },
      props,
    ),
  });
}
