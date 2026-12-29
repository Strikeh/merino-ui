"use client";

import type { ComponentProps, Ref } from "react";
import { cn } from "@merino-ui/core";

export type SkeletonShape = "text" | "rect" | "circle";

export interface SkeletonProps extends ComponentProps<"div"> {
  /** `text` is one line of body text, `rect` a block, `circle` a round block such as an avatar. Defaults to rect. */
  shape?: SkeletonShape;
  /** Pulses while loading. Defaults to true; reduced motion always shows it static. */
  animated?: boolean;
  ref?: Ref<HTMLDivElement>;
}

const shapeClass: Record<SkeletonShape, string> = {
  text: "h-[1em] w-full rounded-sm",
  rect: "h-16 w-full rounded-card",
  circle: "size-10 rounded-full",
};

/**
 * The keyframes ship with the item so it stays self-contained. React 19 hoists a style with
 * `href` and `precedence` into the head once, however many skeletons render. The duration comes
 * from the motion tokens, whose reduced branch is static here: the animation is dropped instead.
 */
function SkeletonStyles() {
  return (
    <style href="merino-skeleton" precedence="default">{`
@keyframes merino-skeleton-pulse { 50% { opacity: 0.55; } }
[data-slot="skeleton"][data-animated="true"] {
  animation: merino-skeleton-pulse calc(var(--merino-dur-slow) * 8) var(--merino-ease-standard) infinite;
}
@media (prefers-reduced-motion: reduce) {
  [data-slot="skeleton"][data-animated="true"] { animation: none; }
}
:root[data-motion="reduced"] [data-slot="skeleton"][data-animated="true"] { animation: none; }
`}</style>
  );
}

/** A placeholder block. Mark the loading region `aria-busy="true"`; the block itself is hidden from assistive technology. */
export function Skeleton({
  shape = "rect",
  animated = true,
  className,
  ref,
  ...props
}: SkeletonProps) {
  return (
    <>
      <SkeletonStyles />
      <div
        ref={ref}
        data-slot="skeleton"
        data-shape={shape}
        data-animated={animated ? "true" : "false"}
        aria-hidden="true"
        className={cn("block bg-surface-active", shapeClass[shape], className)}
        {...props}
      />
    </>
  );
}

export interface SkeletonTextProps extends ComponentProps<"div"> {
  /** Number of lines. Defaults to 3. */
  lines?: number;
  animated?: boolean;
  ref?: Ref<HTMLDivElement>;
}

/** Several text lines; the last is shorter, like the end of a paragraph. */
export function SkeletonText({
  lines = 3,
  animated = true,
  className,
  ref,
  ...props
}: SkeletonTextProps) {
  const count = Math.max(1, Math.floor(lines));
  return (
    <div
      ref={ref}
      data-slot="skeleton-text"
      aria-hidden="true"
      className={cn("flex flex-col gap-2 text-ui-base", className)}
      {...props}
    >
      {Array.from({ length: count }, (_, index) => (
        <Skeleton
          key={index}
          shape="text"
          animated={animated}
          className={count > 1 && index === count - 1 ? "w-3/5" : undefined}
        />
      ))}
    </div>
  );
}
