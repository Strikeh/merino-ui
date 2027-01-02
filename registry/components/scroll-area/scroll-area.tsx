"use client";

import type { CSSProperties, Ref } from "react";
import { DirectionProvider, useDirection } from "@base-ui/react/direction-provider";
import { ScrollArea as BaseScrollArea } from "@base-ui/react/scroll-area";
import { cn, useElementDirection } from "@merino-ui/core";

export type ScrollAreaOrientation = "vertical" | "horizontal" | "both";
export type ScrollAreaScrollbar = "auto" | "always";

export interface ScrollAreaProps extends Omit<
  BaseScrollArea.Root.Props,
  "className" | "style" | "ref" | "children"
> {
  /** Which directions scroll. Defaults to vertical. */
  orientation?: ScrollAreaOrientation;
  /** Fades the content out at an edge that has more to scroll to. Defaults to true. */
  fade?: boolean;
  /**
   * When the scrollbar shows: auto on hover, while scrolling and on touch, always whenever there is more
   * to scroll to. Defaults to auto.
   */
  scrollbar?: ScrollAreaScrollbar;
  /** Names the scrolling region for assistive technology. Pass it whenever the content scrolls. */
  "aria-label"?: string;
  "aria-labelledby"?: string;
  children?: React.ReactNode;
  /** Classes for the scrolling viewport, such as padding. */
  viewportClassName?: string;
  /** The element that scrolls, for scrollTo, scrollTop or a scroll listener. */
  viewportRef?: Ref<HTMLDivElement>;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

/*
 * The focus ring sits on the root, because the viewport's mask would clip a ring drawn on it. It is for the
 * viewport's own focus: a control inside draws a ring of its own. The :where() keeps it as light as a plain
 * class, so a caller's has-focus-visible:shadow-* still wins.
 */
const focusRing =
  "[&:where(:has(>[data-slot=scroll-area-viewport]:focus-visible))]:shadow-(--merino-focus-ring)";

/*
 * The edge fade is a mask, so it works on any background. Only the mask's alpha is read, so its
 * stops are not colours. Base UI sets --scroll-area-overflow-* to the distance still hidden on each
 * side; the fade is that distance up to 24px, which makes it grow in as you scroll away from an end.
 * A gradient knows no start side, so the sideways one is told where the content starts.
 * The scroll padding is the fade's own 24px: what the keyboard or scrollIntoView brings in stops clear of it.
 */
const fadeMask =
  "scroll-p-6 [mask-image:linear-gradient(to_bottom,transparent,black_min(var(--scroll-area-overflow-y-start,0px),24px),black_calc(100%-min(var(--scroll-area-overflow-y-end,0px),24px)),transparent),linear-gradient(var(--merino-scroll-area-inline),transparent,black_min(var(--scroll-area-overflow-x-start,0px),24px),black_calc(100%-min(var(--scroll-area-overflow-x-end,0px),24px)),transparent)] [mask-composite:intersect]";

const fadeAlong = {
  ltr: "[--merino-scroll-area-inline:to_right]",
  rtl: "[--merino-scroll-area-inline:to_left]",
};

/* keepMounted: Base UI otherwise mounts a scrollbar only once content overflows, which no unit test can
   lay out. It then gives a thumb with nothing to scroll its smallest length, so the bar hides itself. */
const scrollbarBase =
  "group/scrollbar flex touch-none transition-opacity duration-(--merino-dur-fast) ease-(--merino-ease-standard) select-none";

const shown: Record<ScrollAreaScrollbar, string> = {
  auto: "opacity-0 data-hovering:opacity-100 data-scrolling:opacity-100 pointer-coarse:opacity-100",
  always: "",
};

/* The ends stay clear of a round corner, at the theme's own radius, or the thumb would stand on its curve. */
const track = {
  vertical:
    "w-2.5 justify-center py-[max(4px,calc(var(--merino-radius-card)*0.4))] not-data-has-overflow-y:invisible",
  horizontal:
    "h-2.5 items-center px-[max(4px,calc(var(--merino-radius-card)*0.4))] not-data-has-overflow-x:invisible",
};

/* The size and colours of the foundation's native bar, so both kinds look the same side by side. */
const thumbBase =
  "relative rounded-full bg-(--merino-scrollbar-thumb) duration-(--merino-dur-fast) ease-(--merino-ease-standard) group-hover/scrollbar:bg-(--merino-scrollbar-thumb-hover) group-active/scrollbar:bg-(--merino-scrollbar-thumb-hover) before:absolute";

/* Only the thickness moves: Base UI sets the length and measures it while dragging, so a length still
   on its way would put the thumb beside the pointer. The unseen before layer is what a press takes hold
   of, the full 10 px of the bar: beside a 4 px thumb a press would count as one on the track and jump. */
const thumb = {
  vertical:
    "w-1 transition-[width,background-color] group-hover/scrollbar:w-1.5 group-active/scrollbar:w-1.5 before:inset-y-0 before:-inset-x-[3px]",
  horizontal:
    "h-1 transition-[height,background-color] group-hover/scrollbar:h-1.5 group-active/scrollbar:h-1.5 before:inset-x-0 before:-inset-y-[3px]",
};

export function ScrollArea({
  orientation = "vertical",
  fade = true,
  scrollbar = "auto",
  viewportClassName,
  viewportRef,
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
        // A column, so a max-height on the root reaches the viewport too: a height of 100% would not.
        className={cn("relative flex min-h-0 min-w-0 flex-col", focusRing, className)}
        {...props}
      >
        <BaseScrollArea.Viewport
          ref={viewportRef}
          data-slot="scroll-area-viewport"
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledby}
          className={({ hasOverflowX, hasOverflowY }) =>
            cn(
              // Isolated, so a sticky header or anything else raised in the content stays under the scrollbar.
              "isolate size-full rounded-[inherit] focus-visible:shadow-none!",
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
        {vertical ? <Scrollbar orientation="vertical" when={scrollbar} /> : null}
        {horizontal ? <Scrollbar orientation="horizontal" when={scrollbar} /> : null}
        {/* Keeps the two bars from crossing. */}
        {vertical && horizontal ? <BaseScrollArea.Corner data-slot="scroll-area-corner" /> : null}
      </BaseScrollArea.Root>
    </DirectionProvider>
  );
}

function Scrollbar({
  orientation,
  when,
}: {
  orientation: "vertical" | "horizontal";
  when: ScrollAreaScrollbar;
}) {
  return (
    <BaseScrollArea.Scrollbar
      orientation={orientation}
      keepMounted
      data-slot="scroll-area-scrollbar"
      className={cn(scrollbarBase, shown[when], track[orientation])}
    >
      <BaseScrollArea.Thumb
        data-slot="scroll-area-thumb"
        className={cn(thumbBase, thumb[orientation])}
      />
    </BaseScrollArea.Scrollbar>
  );
}
