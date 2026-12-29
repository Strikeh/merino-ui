"use client";

import type { CSSProperties, Ref } from "react";
import { DirectionProvider, useDirection } from "@base-ui/react/direction-provider";
import { ScrollArea as BaseScrollArea } from "@base-ui/react/scroll-area";
import { cn, useElementDirection } from "@merino-ui/core";

export type ScrollAreaOrientation = "vertical" | "horizontal" | "both";

export interface ScrollAreaProps extends Omit<
  BaseScrollArea.Root.Props,
  "className" | "style" | "ref" | "children"
> {
  /** Which directions scroll. Defaults to vertical. */
  orientation?: ScrollAreaOrientation;
  /** Fades the content out at an edge that has more to scroll to. Defaults to true. */
  fade?: boolean;
  /** Names the scrolling region for assistive technology. Pass it whenever the content scrolls. */
  "aria-label"?: string;
  "aria-labelledby"?: string;
  children?: React.ReactNode;
  /** Classes for the scrolling viewport, such as padding. */
  viewportClassName?: string;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

/*
 * The focus ring sits on the root, because the viewport's mask would clip a ring drawn on it.
 * The edge fade is a mask, so it works on any background. Only the mask's alpha is read, so its
 * stops are not colours. Base UI sets --scroll-area-overflow-* to the distance still hidden on each
 * side; the fade is that distance up to 24px, which makes it grow in as you scroll away from an end.
 * A gradient knows no start side, so the sideways one is told where the content starts.
 */
const fadeMask =
  "[mask-image:linear-gradient(to_bottom,transparent,black_min(var(--scroll-area-overflow-y-start,0px),24px),black_calc(100%-min(var(--scroll-area-overflow-y-end,0px),24px)),transparent),linear-gradient(var(--merino-scroll-area-inline),transparent,black_min(var(--scroll-area-overflow-x-start,0px),24px),black_calc(100%-min(var(--scroll-area-overflow-x-end,0px),24px)),transparent)] [mask-composite:intersect]";

const fadeAlong = {
  ltr: "[--merino-scroll-area-inline:to_right]",
  rtl: "[--merino-scroll-area-inline:to_left]",
};

/* keepMounted: Base UI otherwise mounts a scrollbar only once content overflows, which no unit test can
   lay out. It then gives a thumb with nothing to scroll its smallest length, so the bar hides itself. */
const scrollbar =
  "group/scrollbar flex touch-none p-0.5 opacity-0 transition-opacity duration-(--merino-dur-fast) ease-(--merino-ease-standard) select-none data-hovering:opacity-100 data-scrolling:opacity-100 pointer-coarse:opacity-100";

/* The size and colours of the foundation's native bar, so both kinds look the same side by side. */
const thumb =
  "rounded-full bg-(--merino-scrollbar-thumb) duration-(--merino-dur-fast) ease-(--merino-ease-standard) group-hover/scrollbar:bg-(--merino-scrollbar-thumb-hover) group-active/scrollbar:bg-(--merino-scrollbar-thumb-hover)";

/* Only the thickness moves: Base UI sets the length and measures it while dragging, so a length still
   on its way would put the thumb beside the pointer. */
const thickness = {
  vertical:
    "w-1 transition-[width,background-color] group-hover/scrollbar:w-1.5 group-active/scrollbar:w-1.5",
  horizontal:
    "h-1 transition-[height,background-color] group-hover/scrollbar:h-1.5 group-active/scrollbar:h-1.5",
};

export function ScrollArea({
  orientation = "vertical",
  fade = true,
  viewportClassName,
  className,
  children,
  ref,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  ...props
}: ScrollAreaProps) {
  const vertical = orientation !== "horizontal";
  const horizontal = orientation !== "vertical";
  const inherited = useDirection();
  const [direction, directionRef] = useElementDirection(inherited, ref);
  return (
    <DirectionProvider direction={direction}>
      <BaseScrollArea.Root
        ref={directionRef}
        data-slot="scroll-area"
        data-orientation={orientation}
        className={cn(
          "relative min-h-0 min-w-0 has-focus-visible:shadow-(--merino-focus-ring)",
          className,
        )}
        {...props}
      >
        <BaseScrollArea.Viewport
          data-slot="scroll-area-viewport"
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledby}
          className={({ hasOverflowX, hasOverflowY }) =>
            cn(
              "size-full rounded-[inherit] focus-visible:shadow-none!",
              // Only a direction with something to scroll keeps its scrolls to itself: Chromium and WebKit
              // let overscroll-behavior swallow a swipe or a wheel turn even where nothing can move, and
              // the page then stands still under the finger. Classes from the state, not data-* variants,
              // which would outrank an overscroll utility in viewportClassName.
              hasOverflowX && "overscroll-x-contain",
              vertical && hasOverflowY && "overscroll-y-contain",
              fade && [fadeMask, fadeAlong[direction]],
              viewportClassName,
            )
          }
        >
          <BaseScrollArea.Content data-slot="scroll-area-content">
            {/* The content is the app's own and can hold parts that run the other way. */}
            <DirectionProvider direction={inherited}>{children}</DirectionProvider>
          </BaseScrollArea.Content>
        </BaseScrollArea.Viewport>
        {vertical ? (
          <BaseScrollArea.Scrollbar
            orientation="vertical"
            keepMounted
            data-slot="scroll-area-scrollbar"
            className={cn(scrollbar, "w-2.5 justify-center not-data-has-overflow-y:invisible")}
          >
            <BaseScrollArea.Thumb
              data-slot="scroll-area-thumb"
              className={cn(thumb, thickness.vertical)}
            />
          </BaseScrollArea.Scrollbar>
        ) : null}
        {horizontal ? (
          <BaseScrollArea.Scrollbar
            orientation="horizontal"
            keepMounted
            data-slot="scroll-area-scrollbar"
            className={cn(scrollbar, "h-2.5 items-center not-data-has-overflow-x:invisible")}
          >
            <BaseScrollArea.Thumb
              data-slot="scroll-area-thumb"
              className={cn(thumb, thickness.horizontal)}
            />
          </BaseScrollArea.Scrollbar>
        ) : null}
      </BaseScrollArea.Root>
    </DirectionProvider>
  );
}
