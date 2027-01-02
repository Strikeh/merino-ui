"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode, type Ref } from "react";
import { Progress as BaseProgress } from "@base-ui/react/progress";
import { cn } from "@merino-ui/core";

export type ProgressSize = "sm" | "md" | "lg";
export type ProgressTone = "accent" | "success" | "warning" | "danger";
export type ProgressShape = "bar" | "ring";

export interface ProgressProps extends Omit<
  BaseProgress.Root.Props,
  "className" | "style" | "ref" | "children" | "value"
> {
  /** Current value between min and max. Pass null for work of unknown length. */
  value: number | null;
  /** A horizontal bar or a circular ring. Defaults to bar. */
  shape?: ProgressShape;
  /** Height of the bar, or diameter of the ring. Defaults to md. */
  size?: ProgressSize;
  /** Colour of the filled part. Defaults to accent. */
  tone?: ProgressTone;
  /** Visible name. Without one, pass aria-label or aria-labelledby. */
  label?: ReactNode;
  /** Shows the formatted value beside the label. Ignored while indeterminate. */
  showValue?: boolean;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

const sizeClass: Record<ProgressSize, string> = {
  sm: "h-1",
  md: "h-1.5",
  lg: "h-2.5",
};

/** Ring diameter and stroke: 32, 48 and 64 px. */
const ringSizeClass: Record<ProgressSize, string> = {
  sm: "size-8",
  md: "size-12",
  lg: "size-16",
};

const ringStroke: Record<ProgressSize, number> = { sm: 4, md: 3.5, lg: 3 };

const ringValueClass: Record<ProgressSize, string> = {
  sm: "sr-only",
  md: "text-ui-sm",
  lg: "text-ui-base",
};

// Accent fills with track-on, as Slider does: the contrast sweep holds it at 3:1 on a surface in both
// themes, while the plain accent is made for white labels and falls short on a dark card.
const ringToneClass: Record<ProgressTone, string> = {
  accent: "stroke-track-on",
  success: "stroke-(--merino-success-mark,var(--merino-success))",
  warning: "stroke-(--merino-warning-mark,var(--merino-warning))",
  danger: "stroke-(--merino-danger-mark,var(--merino-danger))",
};

const toneClass: Record<ProgressTone, string> = {
  accent: "bg-track-on",
  success: "bg-(--merino-success-mark,var(--merino-success))",
  warning: "bg-(--merino-warning-mark,var(--merino-warning))",
  danger: "bg-(--merino-danger-mark,var(--merino-danger))",
};

/**
 * Milliseconds in a CSS time token; 0 when it is missing. A minified stylesheet writes 220ms as
 * .22s, and a custom property keeps the text it was given, so both units are read.
 */
function tokenMs(element: Element, name: string): number {
  const value = getComputedStyle(element).getPropertyValue(name).trim();
  const amount = Number.parseFloat(value);
  if (Number.isNaN(amount)) return 0;
  if (value.endsWith("ms")) return amount;
  return value.endsWith("s") ? amount * 1000 : 0;
}

/**
 * Slides the bar across the track while the length of the work is unknown. The reduced branch is
 * decided by the foundation's press-scale token, which is 1 for the system setting and for
 * data-motion="reduced" alike; a media query alone would miss the attribute.
 */
function useIndeterminateSlide(active: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (!active || !element || typeof element.animate !== "function") return;
    const style = getComputedStyle(element);
    const reduced = style.getPropertyValue("--merino-press-scale").trim() === "1";
    if (reduced) return;
    const animation = element.animate(
      [
        { transform: "translateX(calc(var(--progress-way) * -100%))" },
        { transform: "translateX(calc(var(--progress-way) * 250%))" },
      ],
      {
        duration: tokenMs(element, "--merino-dur-slow") * 6,
        easing: style.getPropertyValue("--merino-ease-standard").trim() || "linear",
        iterations: Infinity,
      },
    );
    return () => animation.cancel();
  }, [active]);
  return ref;
}

export function Progress({
  value,
  min = 0,
  max = 100,
  shape = "bar",
  size = "md",
  tone = "accent",
  label,
  showValue = false,
  className,
  style,
  ref,
  ...props
}: ProgressProps) {
  const indeterminate = value === null;
  const slide = useIndeterminateSlide(indeterminate && shape === "bar");
  const hasHeader = label !== undefined || (showValue && !indeterminate);

  if (shape === "ring") {
    const percent =
      value === null || max <= min
        ? 0
        : Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));
    const radius = 12 - ringStroke[size] / 2;
    return (
      <BaseProgress.Root
        ref={ref}
        value={value}
        min={min}
        max={max}
        data-slot="progress"
        data-shape="ring"
        data-size={size}
        data-tone={tone}
        style={style}
        className={cn("inline-flex items-center gap-3", className)}
        {...props}
      >
        <span className={cn("relative inline-flex shrink-0", ringSizeClass[size])}>
          {/* pathLength 100 lets the dash offset be the remaining percentage directly. */}
          <svg
            data-slot="progress-ring"
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            className={cn(
              "size-full",
              indeterminate &&
                "animate-spin [animation-duration:calc(var(--merino-dur-slow)*5)] motion-reduce:animate-none in-data-[motion=reduced]:animate-none",
            )}
          >
            <circle
              cx="12"
              cy="12"
              r={radius}
              strokeWidth={ringStroke[size]}
              className="stroke-track"
            />
            <circle
              data-slot="progress-indicator"
              cx="12"
              cy="12"
              r={radius}
              strokeWidth={ringStroke[size]}
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray="100 100"
              strokeDashoffset={indeterminate ? 75 : 100 - percent}
              transform="rotate(-90 12 12)"
              className={cn(
                ringToneClass[tone],
                "transition-[stroke-dashoffset] duration-(--merino-dur-base) ease-(--merino-ease-standard)",
                percent === 0 && !indeterminate && "opacity-0",
              )}
            />
          </svg>
          {showValue && !indeterminate ? (
            <BaseProgress.Value
              data-slot="progress-value"
              className={cn(
                "absolute inset-0 flex items-center justify-center font-(--merino-label-weight) text-fg tabular-nums",
                ringValueClass[size],
              )}
            />
          ) : null}
        </span>
        {label !== undefined ? (
          <BaseProgress.Label
            data-slot="progress-label"
            className="text-(length:--merino-label-size) font-(--merino-label-weight) text-fg font-(family-name:--merino-label-font) [text-transform:var(--merino-label-case)] tracking-(--merino-label-tracking)"
          >
            {label}
          </BaseProgress.Label>
        ) : null}
      </BaseProgress.Root>
    );
  }

  return (
    <BaseProgress.Root
      ref={ref}
      value={value}
      min={min}
      max={max}
      data-slot="progress"
      data-shape="bar"
      data-size={size}
      data-tone={tone}
      style={style}
      className={cn("flex w-full flex-col gap-1.5", className)}
      {...props}
    >
      {hasHeader ? (
        <div data-slot="progress-header" className="flex items-baseline justify-between gap-3">
          {label !== undefined ? (
            <BaseProgress.Label
              data-slot="progress-label"
              className="text-(length:--merino-label-size) font-(--merino-label-weight) text-fg font-(family-name:--merino-label-font) [text-transform:var(--merino-label-case)] tracking-(--merino-label-tracking)"
            >
              {label}
            </BaseProgress.Label>
          ) : (
            <span />
          )}
          {showValue && !indeterminate ? (
            <BaseProgress.Value
              data-slot="progress-value"
              className="text-ui-sm text-fg-muted tabular-nums"
            />
          ) : null}
        </div>
      ) : null}
      <BaseProgress.Track
        data-slot="progress-track"
        className={cn(
          "relative block w-full overflow-hidden rounded-round bg-track forced-colors:outline-1 forced-colors:outline-solid forced-colors:outline-[CanvasText]",
          sizeClass[size],
        )}
      >
        <BaseProgress.Indicator
          ref={slide}
          data-slot="progress-indicator"
          className={cn(
            "block h-full rounded-round",
            "forced-colors:forced-color-adjust-none forced-colors:bg-[Highlight]",
            toneClass[tone],
            "transition-[width] duration-(--merino-dur-base) ease-(--merino-ease-standard)",
            "data-indeterminate:w-2/5 data-indeterminate:transition-none",
            // Not rtl:, for the reasons Switch's thumb gives.
            "[--progress-way:1] [[dir=rtl]_&:not([dir=rtl]_[dir=ltr]_*)]:[--progress-way:-1]",
            "data-indeterminate:in-data-[motion=reduced]:w-full data-indeterminate:in-data-[motion=reduced]:opacity-40 data-indeterminate:motion-reduce:w-full data-indeterminate:motion-reduce:opacity-40",
          )}
        />
      </BaseProgress.Track>
    </BaseProgress.Root>
  );
}
