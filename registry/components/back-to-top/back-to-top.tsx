"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type Ref,
  type RefObject,
} from "react";
import { cn, type ControlSize } from "@merino-ui/core";
import { Button, type ButtonProps } from "../button/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  type TooltipContentProps,
} from "../tooltip/tooltip";

export type BackToTopTone = "accent" | "neutral";

/** An element, a ref to one, or null for the page itself. */
export type BackToTopElement = HTMLElement | null | RefObject<HTMLElement | null>;

export interface BackToTopProps extends Omit<
  ButtonProps,
  | "variant"
  | "size"
  | "iconOnly"
  | "count"
  | "shortcut"
  | "loading"
  | "children"
  | "aria-label"
  | "aria-labelledby"
  | "ref"
> {
  /** The scroll container to follow and return to the top. Defaults to the page. */
  target?: BackToTopElement;
  /**
   * Pixels the scroller must move before the button shows; it then stays until the scroller is back at
   * its top. Defaults to the scroller's own height.
   */
  showAfter?: number;
  /** Where focus goes on a press. Defaults to the scroller's first h1, else main (or the scroller). */
  focusTarget?: BackToTopElement;
  /** Colour of the ring's fill. Defaults to accent. */
  tone?: BackToTopTone;
  /** Control height. Defaults to lg. */
  size?: ControlSize;
  /** The accessible name and the tooltip text. Defaults to "Back to top". */
  label?: string;
  /** Where the tooltip mounts. Pass an element inside a themed subtree to inherit its theme. */
  container?: TooltipContentProps["container"];
  /** Replaces the arrow-up icon. It is decorative, so the label names the button. */
  children?: ReactNode;
  ref?: Ref<HTMLElement>;
}

/**
 * How far the scroller is between its top (0) and its end (1). Browsers report a fractional
 * scrollTop that can stop just short of the end, so the last pixel counts as the end.
 */
export function scrollProgress(scrollTop: number, scrollHeight: number, clientHeight: number) {
  const range = scrollHeight - clientHeight;
  if (range <= 0) return 0;
  if (range - scrollTop <= 1) return 1;
  return Math.min(Math.max(scrollTop / range, 0), 1);
}

function resolve(element: BackToTopElement | undefined): HTMLElement | null {
  if (!element) return null;
  return element instanceof HTMLElement ? element : element.current;
}

function pageScroller(): HTMLElement {
  return document.scrollingElement instanceof HTMLElement
    ? document.scrollingElement
    : document.documentElement;
}

/* idle: never shown since the last exit, so the next entry rises the full rise-in distance.
   hidden: leaving on the exit tokens; it returns to idle once the fade ends. */
type Phase = "idle" | "shown" | "hidden";

/* The button's own press (scale, translate) and hover colours keep their transitions here, because
   this inline list replaces the Button's class-based one. */
const own =
  "scale var(--merino-button-press-in) var(--merino-button-press-ease), translate var(--merino-button-press-in) var(--merino-button-press-ease), background-color var(--merino-dur-fast) var(--merino-ease-standard), box-shadow var(--merino-dur-fast) var(--merino-ease-standard)";

const phaseStyle: Record<Phase, CSSProperties> = {
  idle: {
    opacity: 0,
    visibility: "hidden",
    transform: "translateY(calc(var(--merino-enter-y) * 2)) scale(var(--merino-enter-scale))",
    transition: "none",
  },
  shown: {
    opacity: 1,
    visibility: "visible",
    transform: "none",
    transition: `opacity var(--merino-enter-fade) var(--merino-ease-enter), transform var(--merino-spring-enter), ${own}`,
  },
  hidden: {
    opacity: 0,
    visibility: "hidden",
    transform: "translateY(var(--merino-exit-y)) scale(var(--merino-exit-scale))",
    transition:
      "opacity var(--merino-exit-fade) var(--merino-ease-exit), transform var(--merino-exit-fade) var(--merino-ease-exit), visibility var(--merino-exit-fade) linear",
  },
};

const fillTone: Record<BackToTopTone, string> = {
  accent: "stroke-track-on",
  neutral: "stroke-fg",
};

function ArrowUpIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M8 13V3.5M4 7.5l4-4 4 4" />
    </svg>
  );
}

/**
 * A round button that returns a scroller to its top. Its edge is a ring that fills clockwise from
 * 12 o'clock with how far the scroller has gone, and closes at the end.
 */
export function BackToTop({
  target,
  showAfter,
  focusTarget,
  tone = "accent",
  size = "lg",
  label = "Back to top",
  container,
  children,
  className,
  style,
  onClick,
  ref,
  ...props
}: BackToTopProps) {
  const [phase, setPhase] = useState<Phase>("idle");
  const fill = useRef<SVGCircleElement>(null);

  useEffect(() => {
    const element = resolve(target);
    const scroller = element ?? pageScroller();
    const events: EventTarget = element ?? window;
    let frame = 0;

    const measure = () => {
      frame = 0;
      const { scrollTop, scrollHeight, clientHeight } = scroller;
      const progress = scrollProgress(scrollTop, scrollHeight, clientHeight);
      const circle = fill.current;
      if (circle) {
        // Written straight to the element: a React render per scroll frame would be wasted work.
        circle.style.strokeDasharray = `${progress * 100} 100`;
        circle.style.visibility = progress > 0 ? "visible" : "hidden";
      }
      // A scroller at its top never shows the button, whatever showAfter says. showAfter only decides
      // when it comes: a button that left at that same line would be gone with a screen still to go.
      setPhase((current) => {
        const shown =
          scrollTop > 0 && (current === "shown" || scrollTop >= (showAfter ?? clientHeight));
        return shown ? "shown" : current === "shown" ? "hidden" : current;
      });
    };
    const schedule = () => {
      if (frame === 0) frame = window.requestAnimationFrame(measure);
    };

    measure();
    events.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    // A scroller of fixed height keeps its own size when its content grows, so the boxes in it are
    // watched as well.
    const content = element ?? document.body;
    const resized = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(schedule);
    resized?.observe(scroller);
    for (const box of [content, ...content.children]) resized?.observe(box);
    // Text placed straight in the scroller, or rows in a wrapper of fixed height, resize no watched box.
    const changed = new MutationObserver((records) => {
      for (const { target: parent, removedNodes, addedNodes } of records) {
        if (parent !== content) continue;
        for (const node of removedNodes) if (node instanceof Element) resized?.unobserve(node);
        for (const node of addedNodes) if (node instanceof Element) resized?.observe(node);
      }
      schedule();
    });
    changed.observe(content, { childList: true, characterData: true, subtree: true });
    return () => {
      events.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      resized?.disconnect();
      changed.disconnect();
      window.cancelAnimationFrame(frame);
    };
  }, [target, showAfter]);

  const returnToTop = (button: HTMLElement) => {
    const element = resolve(target);
    const scroller = element ?? pageScroller();
    const root = element ?? document;
    const focus =
      resolve(focusTarget) ??
      root.querySelector<HTMLElement>("h1") ??
      element ??
      document.querySelector<HTMLElement>("main");
    // Focus moves first, so a keyboard user is not left on a button that hides once the top is reached.
    if (focus) {
      if (!focus.hasAttribute("tabindex")) focus.setAttribute("tabindex", "-1");
      focus.focus({ preventScroll: true });
    }
    // The nearest data-motion switch wins over the system setting, as it does for the motion tokens.
    const switched = button.closest("[data-motion]")?.getAttribute("data-motion");
    const reduced = switched
      ? switched === "reduced"
      : window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;
    scroller.scrollTo({ top: 0, behavior: reduced ? "instant" : "smooth" });
  };

  const handleClick: NonNullable<ButtonProps["onClick"]> = (event) => {
    onClick?.(event);
    if (!event.defaultPrevented) returnToTop(event.currentTarget);
  };

  const shown = phase === "shown";
  return (
    <Tooltip disabled={!shown}>
      <TooltipTrigger
        // The tooltip repeats the button's name, so describing the button by it would read it twice.
        aria-describedby={undefined}
        render={
          <Button
            ref={ref}
            data-slot="back-to-top"
            data-state={shown ? "shown" : "hidden"}
            data-tone={tone}
            variant="ghost"
            size={size}
            iconOnly
            aria-label={label}
            data-cover=""
            inert={!shown}
            onClick={handleClick}
            onTransitionEnd={(event) => {
              if (event.target === event.currentTarget && event.propertyName === "opacity")
                setPhase((current) => (current === "hidden" ? "idle" : current));
            }}
            className={cn(
              "fixed right-6 bottom-6 z-40 rounded-full bg-surface-raised text-fg shadow-ui-md",
              "pointer-coarse:min-w-(--merino-hit-min)",
              className,
            )}
            style={{ ...phaseStyle[phase], ...style }}
            {...props}
          >
            <svg
              data-slot="back-to-top-ring"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 size-full overflow-visible [rotate:-90deg]"
            >
              <circle
                cx="50%"
                cy="50%"
                r="50%"
                className="fill-none stroke-track [r:calc(50%-1px)]"
                strokeWidth="1"
              />
              <circle
                ref={fill}
                data-slot="back-to-top-fill"
                cx="50%"
                cy="50%"
                r="50%"
                pathLength="100"
                className={cn("fill-none [r:calc(50%-1px)]", fillTone[tone])}
                strokeWidth="2"
                strokeLinecap="round"
                style={{ strokeDasharray: "0 100", visibility: "hidden" }}
              />
            </svg>
            {children ?? <ArrowUpIcon />}
          </Button>
        }
      />
      <TooltipContent side="left" container={container}>
        {label}
      </TooltipContent>
    </Tooltip>
  );
}
