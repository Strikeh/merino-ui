import type { HTMLAttributes, Ref } from "react";
import { cn } from "@merino-ui/core";

export type StatusDotTone = "neutral" | "success" | "warning" | "danger";

const toneClass: Record<StatusDotTone, string> = {
  neutral: "bg-fg-subtle",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
};

export interface StatusDotProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  tone?: StatusDotTone;
  /** Text read by assistive technology. Colour alone never carries the meaning. */
  label: string;
  ref?: Ref<HTMLSpanElement>;
}

export function StatusDot({ tone = "neutral", label, className, ref, ...props }: StatusDotProps) {
  return (
    <span
      ref={ref}
      data-slot="status-dot"
      role="img"
      aria-label={label}
      data-tone={tone}
      className={cn("inline-block size-2 rounded-full", toneClass[tone], className)}
      {...props}
    />
  );
}
