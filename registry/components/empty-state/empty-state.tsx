"use client";

import type { ComponentProps, CSSProperties, Ref } from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "@merino-ui/core";

export type EmptyStateSize = "sm" | "md" | "lg";
export type EmptyStateAlign = "center" | "start";

export interface EmptyStateProps extends Omit<
  useRender.ComponentProps<"div">,
  "className" | "style" | "ref"
> {
  /** Padding and type scale. Defaults to md. */
  size?: EmptyStateSize;
  /** Centres the content (default) or aligns it to the start edge. */
  align?: EmptyStateAlign;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLElement>;
}

const sizeClass: Record<EmptyStateSize, string> = {
  sm: "gap-2 px-4 py-6",
  md: "gap-3 px-6 py-10",
  lg: "gap-4 px-8 py-16",
};

/** Placeholder for a list, table or page that has nothing to show yet. Compose it with the parts below. */
export function EmptyState({
  size = "md",
  align = "center",
  className,
  style,
  render,
  ref,
  ...props
}: EmptyStateProps) {
  return useRender({
    defaultTagName: "div",
    render,
    ref,
    props: mergeProps<"div">(
      {
        "data-slot": "empty-state",
        "data-size": size,
        "data-align": align,
        style,
        className: cn(
          "flex flex-col rounded-card border border-(--merino-control-edge) bg-fill text-fg",
          align === "center" ? "items-center text-center" : "items-start text-start",
          sizeClass[size],
          className,
        ),
      } as Record<`data-${string}`, string>,
      props,
    ),
  });
}

export interface EmptyStateIconProps extends ComponentProps<"div"> {
  ref?: Ref<HTMLDivElement>;
}

/** A framed slot for a decorative icon. It is hidden from assistive technology. */
export function EmptyStateIcon({ className, ref, ...props }: EmptyStateIconProps) {
  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-slot="empty-state-icon"
      className={cn(
        "mb-1 inline-flex size-12 items-center justify-center rounded-card border border-(--merino-control-edge) bg-piece shadow-ui-lift text-fg-muted [&>svg]:size-6",
        className,
      )}
      {...props}
    />
  );
}

export interface EmptyStateTitleProps extends ComponentProps<"h3"> {
  /** Heading level to render. Defaults to h3; pick the level that fits the page outline. */
  as?: "h2" | "h3" | "h4";
  ref?: Ref<HTMLHeadingElement>;
}

export function EmptyStateTitle({
  as: Tag = "h3",
  className,
  ref,
  ...props
}: EmptyStateTitleProps) {
  return (
    <Tag
      ref={ref}
      data-slot="empty-state-title"
      className={cn(
        "font-display text-ui-lg leading-ui-title font-(--merino-weight-title) tracking-ui-title",
        className,
      )}
      {...props}
    />
  );
}

export interface EmptyStateDescriptionProps extends ComponentProps<"p"> {
  ref?: Ref<HTMLParagraphElement>;
}

export function EmptyStateDescription({ className, ref, ...props }: EmptyStateDescriptionProps) {
  return (
    <p
      ref={ref}
      data-slot="empty-state-description"
      className={cn("max-w-sm text-ui-base leading-ui-body text-fg-muted", className)}
      {...props}
    />
  );
}

export interface EmptyStateActionsProps extends ComponentProps<"div"> {
  ref?: Ref<HTMLDivElement>;
}

/** Row for the next steps, such as a primary button. It wraps on narrow screens. */
export function EmptyStateActions({ className, ref, ...props }: EmptyStateActionsProps) {
  return (
    <div
      ref={ref}
      data-slot="empty-state-actions"
      className={cn("mt-2 flex flex-wrap gap-(--merino-gap-inline)", className)}
      {...props}
    />
  );
}
