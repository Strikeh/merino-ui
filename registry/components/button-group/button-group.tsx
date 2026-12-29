"use client";

import {
  Children,
  Fragment,
  isValidElement,
  type CSSProperties,
  type ReactNode,
  type Ref,
} from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "@merino-ui/core";

export type ButtonGroupOrientation = "horizontal" | "vertical";

export interface ButtonGroupProps extends Omit<
  useRender.ComponentProps<"div">,
  "className" | "style" | "ref" | "role" | "aria-label"
> {
  /** Names the group for assistive technology, such as "Text alignment". */
  "aria-label": string;
  /** Direction of the buttons. Defaults to horizontal. */
  orientation?: ButtonGroupOrientation;
  /** Joins the buttons under one frame with hairline dividers. Defaults to true; false gives an 8 px gap. */
  attached?: boolean;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLElement>;
}

/** Hairlines are separate elements, so a pressed button shrinks without moving them. */
function withDividers(children: ReactNode, orientation: ButtonGroupOrientation): ReactNode[] {
  const parts = Children.toArray(children).flatMap((child) =>
    isValidElement(child) && child.type === Fragment
      ? Children.toArray((child.props as { children?: ReactNode }).children)
      : [child],
  );
  return parts.flatMap((child, index) =>
    index === 0
      ? [child]
      : [
          <span
            key={`divider-${index}`}
            data-slot="button-group-divider"
            aria-hidden="true"
            className={cn(
              "shrink-0 self-stretch bg-hairline",
              orientation === "horizontal" ? "w-px" : "h-px",
            )}
          />,
          child,
        ],
  );
}

/** Buttons that belong together under one name, in a row or a column. */
export function ButtonGroup({
  orientation = "horizontal",
  attached = true,
  className,
  style,
  render,
  children,
  ref,
  ...props
}: ButtonGroupProps) {
  const hooks = {
    "data-slot": "button-group",
    "data-orientation": orientation,
    ...(attached ? { "data-attached": "" } : null),
  } as Record<`data-${string}`, string>;
  return useRender({
    defaultTagName: "div",
    render,
    ref,
    props: mergeProps<"div">(
      {
        role: "group",
        ...hooks,
        style,
        className: cn(
          "inline-flex",
          orientation === "horizontal" ? "flex-row items-stretch" : "flex-col items-stretch",
          attached
            ? [
                "rounded-button border border-(--merino-button-secondary-border) bg-(--merino-button-secondary-bg) shadow-(--merino-button-shadow)",
                // The frame and the hairlines stay still; a pressed part shrinks inside them. These hold for
                // every part, whatever its slot: a slot condition would weigh as much as the end rules
                // below and Tailwind sorts it after them, which squares the ends too.
                "*:rounded-none *:border-0 *:shadow-none",
                "*:focus-visible:relative *:focus-visible:z-10",
                // The ends are found by the hairlines, not as first and last child: an open menu or popover
                // puts focus guards beside its trigger, and those would then be the ends.
                orientation === "horizontal"
                  ? [
                      "*:[&:not([data-slot=button-group-divider],[data-slot=button-group-divider]~*)]:rounded-s-[calc(var(--merino-radius-button)-1px)]",
                      "*:[&:not([data-slot=button-group-divider],:has(~[data-slot=button-group-divider]))]:rounded-e-[calc(var(--merino-radius-button)-1px)]",
                    ]
                  : [
                      "*:[&:not([data-slot=button-group-divider],[data-slot=button-group-divider]~*)]:rounded-t-[calc(var(--merino-radius-button)-1px)]",
                      "*:[&:not([data-slot=button-group-divider],:has(~[data-slot=button-group-divider]))]:rounded-b-[calc(var(--merino-radius-button)-1px)]",
                    ],
              ]
            : "gap-2",
          className,
        ),
        children: attached ? withDividers(children, orientation) : children,
      },
      props,
    ),
  });
}

export interface ButtonGroupTextProps extends Omit<
  useRender.ComponentProps<"span">,
  "className" | "style" | "ref"
> {
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLElement>;
}

/** A text part of the group, such as a count or a unit, in tabular figures. */
export function ButtonGroupText({ className, style, render, ref, ...props }: ButtonGroupTextProps) {
  return useRender({
    defaultTagName: "span",
    render,
    ref,
    props: mergeProps<"span">(
      {
        ...({ "data-slot": "button-group-text" } as Record<`data-${string}`, string>),
        style,
        className: cn(
          "inline-flex h-(--merino-control-h-md) items-center px-(--merino-control-px-md) text-ui-base whitespace-nowrap text-fg-muted tabular-nums",
          className,
        ),
      },
      props,
    ),
  });
}
