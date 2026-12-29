"use client";

import { useEffect, useState, type ComponentProps, type CSSProperties, type Ref } from "react";
import { cn, type ControlSize } from "@merino-ui/core";

export interface SpinnerProps extends Omit<
  ComponentProps<"span">,
  "className" | "style" | "ref" | "children"
> {
  /**
   * What is loading, such as "Loading invoices". With a label the spinner is a polite status
   * region; without one it is decoration and hidden from assistive technology.
   */
  label?: string;
  /** Shows the label beside the spinner instead of only to screen readers. Defaults to false. */
  showLabel?: boolean;
  /** Milliseconds before the spinner shows, so quick work never flashes. Defaults to 0. */
  delay?: number;
  /** Diameter: sm 12 px, md 16 px, lg 24 px. Defaults to md. */
  size?: ControlSize;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLSpanElement>;
}

const sizeClass: Record<ControlSize, string> = {
  sm: "size-3",
  md: "size-4",
  lg: "size-6",
};

/** A turning arc for work of unknown length. It stands still under reduced motion. */
export function Spinner({
  label,
  showLabel = false,
  delay = 0,
  size = "md",
  className,
  style,
  ref,
  ...props
}: SpinnerProps) {
  // Records which delay has run out, so a new delay starts hidden again without a reset in render.
  const [elapsed, setElapsed] = useState<number | null>(null);

  useEffect(() => {
    if (delay <= 0) return;
    const handle = window.setTimeout(() => setElapsed(delay), delay);
    return () => window.clearTimeout(handle);
  }, [delay]);

  const shown = delay <= 0 || elapsed === delay;

  const named = label !== undefined && label !== "";

  // The status region stays mounted while the delay runs: a live region announces only content
  // that appears inside it after it exists.
  return (
    <span
      ref={ref}
      data-slot="spinner"
      data-size={size}
      data-state={shown ? "visible" : "waiting"}
      role={named ? "status" : undefined}
      aria-hidden={named ? undefined : true}
      style={style}
      className={cn(
        "inline-flex items-center gap-(--merino-gap-inline) text-ui-sm text-track-on",
        className,
      )}
      {...props}
    >
      {shown ? (
        <>
          <svg
            data-slot="spinner-arc"
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="none"
            className={cn(
              "shrink-0 animate-spin [animation-duration:calc(var(--merino-dur-slow)*5)] motion-reduce:animate-none in-data-[motion=reduced]:animate-none",
              sizeClass[size],
            )}
          >
            <circle
              cx="8"
              cy="8"
              r="6"
              stroke="currentColor"
              strokeOpacity="0.25"
              strokeWidth="2"
            />
            <path
              d="M14 8a6 6 0 0 0-6-6"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          {named ? (
            <span data-slot="spinner-label" className={showLabel ? "text-fg-muted" : "sr-only"}>
              {label}
            </span>
          ) : null}
        </>
      ) : null}
    </span>
  );
}
