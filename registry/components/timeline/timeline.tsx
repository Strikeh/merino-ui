"use client";

import type { CSSProperties, HTMLAttributes, ReactNode, Ref } from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "@merino-ui/core";

export type TimelineTone = "neutral" | "accent" | "success" | "warning" | "danger";

export interface TimelineProps extends Omit<
  useRender.ComponentProps<"ol">,
  "className" | "style" | "ref"
> {
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLElement>;
}

/** Events in order, each with a time and a state dot, as an ordered list. Fill it with TimelineItem. */
export function Timeline({ className, style, render, ref, ...props }: TimelineProps) {
  const hooks: Record<`data-${string}`, string | undefined> = {
    "data-slot": "timeline",
  };
  return useRender({
    defaultTagName: "ol",
    render,
    ref,
    props: mergeProps<"ol">(
      {
        ...hooks,
        style,
        className: cn("flex w-full flex-col text-ui-base leading-ui-body text-fg", className),
      },
      props,
    ),
  });
}

export interface TimelineItemProps extends Omit<HTMLAttributes<HTMLLIElement>, "title"> {
  /** What happened, such as "Paid in full". It carries the state; the dot only repeats it. */
  title: ReactNode;
  /** When it happened, as people read it, such as "19 Dec, 09:00". */
  time?: ReactNode;
  /** Machine-readable form of the time for the time element, such as "2026-12-19T09:00". */
  dateTime?: string;
  /** Colour of the state dot. */
  tone?: TimelineTone;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLLIElement>;
}

const dotClass: Record<TimelineTone, string> = {
  neutral: "bg-border-strong",
  accent: "bg-track-on",
  success: "bg-(--merino-success-mark,var(--merino-success))",
  warning: "bg-(--merino-warning-mark,var(--merino-warning))",
  danger: "bg-(--merino-danger-mark,var(--merino-danger))",
};

export function TimelineItem({
  title,
  time,
  dateTime,
  tone = "neutral",
  children,
  className,
  ref,
  ...props
}: TimelineItemProps) {
  return (
    <li
      ref={ref}
      data-slot="timeline-item"
      data-tone={tone}
      className={cn("group/timeline flex gap-3", className)}
      {...props}
    >
      <span aria-hidden="true" className="flex flex-col items-center">
        <span
          data-slot="timeline-dot"
          className={cn("mt-1.5 size-2.5 shrink-0 rounded-full", dotClass[tone])}
        />
        {/* The rail runs from this dot down to the next event; the last event has none. */}
        <span
          data-slot="timeline-rail"
          className="mt-1.5 w-px flex-1 bg-hairline group-last/timeline:hidden"
        />
      </span>
      <div
        data-slot="timeline-content"
        className="flex min-w-0 flex-col gap-0.5 pb-5 group-last/timeline:pb-0"
      >
        <span
          data-slot="timeline-title"
          className="font-display font-(--merino-weight-medium) text-fg"
        >
          {title}
        </span>
        {time ? (
          <time
            data-slot="timeline-time"
            dateTime={dateTime}
            className="text-ui-sm text-fg-muted tabular-nums"
          >
            {time}
          </time>
        ) : null}
        {children ? (
          <div data-slot="timeline-body" className="pt-1 text-ui-sm text-fg-muted">
            {children}
          </div>
        ) : null}
      </div>
    </li>
  );
}
