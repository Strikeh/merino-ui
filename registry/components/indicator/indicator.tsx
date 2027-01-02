"use client";

import {
  cloneElement,
  isValidElement,
  useId,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "@merino-ui/core";

export type IndicatorTone = "accent" | "danger" | "success" | "neutral";
export type IndicatorPlacement = "top-end" | "top-start" | "bottom-end" | "bottom-start";
export type IndicatorOverlap = "rectangle" | "circle";

export interface IndicatorProps extends Omit<
  useRender.ComponentProps<"span">,
  "className" | "style" | "ref" | "children"
> {
  /** The avatar, icon or button the indicator sits on. */
  children: ReactNode;
  /** Number to show. Leave it out for a dot. */
  count?: number;
  /** Counts above this show as "99+". */
  max?: number;
  /** Shows a count of 0 instead of hiding the indicator. */
  showZero?: boolean;
  /** What the indicator means, for screen readers, such as "3 unread". */
  label: string;
  tone?: IndicatorTone;
  placement?: IndicatorPlacement;
  /** Circle pulls the indicator in to sit on a round avatar's edge. */
  overlap?: IndicatorOverlap;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLElement>;
}

const toneClass: Record<IndicatorTone, string> = {
  accent: "bg-accent text-accent-fg",
  danger: "bg-danger text-danger-fg",
  success: "bg-success text-success-fg",
  neutral: "bg-fg text-fg-inverse",
};

// A dot has no white number on it, so its accent is track-on: the contrast sweep holds that at 3:1 on a
// dark surface, where the plain accent falls short by itself.
const dotToneClass: Record<IndicatorTone, string> = { ...toneClass, accent: "bg-track-on" };

// The badge is centred on a zero-size anchor at the corner, so it straddles the corner at any width.
// Logical sides keep the anchor on the reading end in right-to-left pages.
const anchorClass: Record<IndicatorOverlap, Record<IndicatorPlacement, string>> = {
  rectangle: {
    "top-end": "top-0 end-0",
    "top-start": "top-0 start-0",
    "bottom-end": "bottom-0 end-0",
    "bottom-start": "bottom-0 start-0",
  },
  // On a circle the corner of the box is empty, so the anchor moves to the circle's edge at 45°,
  // about 15% in from each side.
  circle: {
    "top-end": "top-[15%] end-[15%]",
    "top-start": "top-[15%] start-[15%]",
    "bottom-end": "bottom-[15%] end-[15%]",
    "bottom-start": "bottom-[15%] start-[15%]",
  },
};

/** A count or dot pinned to a corner of an avatar, icon or button, with text for screen readers. */
export function Indicator({
  children,
  count,
  max = 99,
  showZero = false,
  label,
  tone = "accent",
  placement = "top-end",
  overlap = "rectangle",
  className,
  style,
  render,
  ref,
  ...props
}: IndicatorProps) {
  const labelTextId = useId();
  const shown = count === undefined || count > 0 || showZero;
  const text = count === undefined ? null : count > max ? `${max}+` : String(count);

  // The label describes the element it sits on, so a focused button is heard as "Inbox, 12 unread".
  const target =
    shown && isValidElement<HTMLAttributes<HTMLElement>>(children)
      ? cloneElement(children, {
          "aria-describedby": [children.props["aria-describedby"], labelTextId]
            .filter(Boolean)
            .join(" "),
        })
      : children;

  const hooks: Record<`data-${string}`, string | undefined> = {
    "data-slot": "indicator",
    "data-placement": placement,
    "data-tone": tone,
  };
  return useRender({
    defaultTagName: "span",
    render,
    ref,
    props: mergeProps<"span">(
      {
        ...hooks,
        style,
        className: cn("relative inline-flex w-fit shrink-0 align-middle", className),
        children: (
          <>
            {target}
            {shown ? (
              <>
                <span
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute z-10 flex size-0 items-center justify-center",
                    anchorClass[overlap][placement],
                  )}
                >
                  <span
                    data-slot="indicator-badge"
                    data-kind={text === null ? "dot" : "count"}
                    className={cn(
                      "inline-flex shrink-0 items-center justify-center ring-2 ring-(--merino-glass-stuck,var(--merino-bg)) tabular-nums",
                      text === null
                        ? cn("size-2.5 rounded-full", dotToneClass[tone])
                        : cn(
                            "h-5 min-w-5 rounded-round px-1.5 text-ui-xs leading-none font-(--merino-weight-medium)",
                            toneClass[tone],
                          ),
                    )}
                  >
                    {text}
                  </span>
                </span>
                <span id={labelTextId} data-slot="indicator-label" className="sr-only">
                  {label}
                </span>
              </>
            ) : null}
          </>
        ),
      },
      props,
    ),
  });
}
