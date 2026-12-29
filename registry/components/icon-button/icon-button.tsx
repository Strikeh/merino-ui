"use client";

import type { ReactNode, Ref } from "react";
import { cn } from "@merino-ui/core";
import { Button, type ButtonProps } from "../button/button";
import {
  Tooltip,
  TooltipContent,
  TooltipShortcut,
  TooltipTrigger,
  type TooltipContentProps,
  type TooltipSide,
} from "../tooltip/tooltip";

export interface IconButtonProps extends Omit<
  ButtonProps,
  "iconOnly" | "count" | "children" | "aria-label" | "aria-labelledby" | "ref"
> {
  /** The accessible name and the tooltip text. Required: an icon alone names nothing. */
  label: string;
  /** The icon. It is decorative, so the label names the button. */
  children: ReactNode;
  /** Set false to hide only the tooltip; the label still names the button. Defaults to true. */
  tooltip?: boolean;
  /** Side of the tooltip. Defaults to top. */
  tooltipSide?: TooltipSide;
  /** Where the tooltip mounts. Pass an element inside a themed subtree to inherit its theme. */
  container?: TooltipContentProps["container"];
  ref?: Ref<HTMLElement>;
}

/** A square button for one icon, named by its label, which also fills a tooltip. */
export function IconButton({
  label,
  children,
  shortcut,
  tooltip = true,
  tooltipSide = "top",
  container,
  variant = "ghost",
  className,
  ref,
  ...props
}: IconButtonProps) {
  const control = (
    <Button
      ref={ref}
      data-slot="icon-button"
      variant={variant}
      iconOnly
      className={cn("shrink-0", className)}
      aria-label={label}
      shortcut={shortcut}
      {...props}
    >
      {children}
    </Button>
  );
  if (!tooltip) return control;
  return (
    <Tooltip>
      <TooltipTrigger
        data-slot="icon-button"
        // The tooltip repeats the button's name, so describing the button by it would read it twice.
        aria-describedby={undefined}
        render={control}
      />
      <TooltipContent side={tooltipSide} container={container}>
        {label}
        {shortcut ? <TooltipShortcut keys={shortcut} /> : null}
      </TooltipContent>
    </Tooltip>
  );
}
