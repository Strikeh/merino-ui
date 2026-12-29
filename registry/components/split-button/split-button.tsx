"use client";

import type { CSSProperties, ReactNode, Ref } from "react";
import { cn, type ControlSize } from "@merino-ui/core";
import { Button, type ButtonProps } from "../button/button";
import * as Menu from "../dropdown-menu/dropdown-menu";

export type SplitButtonVariant = "primary" | "secondary";

export interface SplitButtonProps extends Omit<
  ButtonProps,
  "variant" | "size" | "iconOnly" | "render" | "nativeButton" | "className" | "style" | "ref"
> {
  variant?: SplitButtonVariant;
  size?: ControlSize;
  /** The menu's items, such as Menu.DropdownMenuItem. Keep the main action out of it. */
  menu: ReactNode;
  /** Names the menu trigger for assistive technology. Defaults to "More options". */
  menuLabel?: string;
  /** Side of the trigger where the menu opens. Defaults to bottom. */
  menuSide?: Menu.DropdownMenuSide;
  /** Alignment of the menu to the trigger. Defaults to end. */
  menuAlign?: Menu.DropdownMenuAlign;
  /** Controlled menu state. Pair with onMenuOpenChange. */
  menuOpen?: boolean;
  /** Initial menu state when uncontrolled. */
  defaultMenuOpen?: boolean;
  onMenuOpenChange?: (open: boolean) => void;
  /** Where the menu mounts. Pass an element inside a themed subtree to inherit its theme. */
  container?: Menu.DropdownMenuContentProps["container"];
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

const frameClass: Record<SplitButtonVariant, string> = {
  primary:
    "border-(--merino-control-edge) bg-(--merino-button-primary-bg) shadow-(--merino-button-primary-shadow) *:data-[slot=split-button-divider]:bg-accent-fg/30",
  secondary:
    "border-(--merino-button-secondary-border) bg-(--merino-button-secondary-bg) shadow-(--merino-button-shadow) *:data-[slot=split-button-divider]:bg-hairline",
};

/** A main action beside a menu of related actions; two Tab stops, so each part is reachable. */
export function SplitButton({
  variant = "secondary",
  size = "md",
  menu,
  menuLabel = "More options",
  menuSide = "bottom",
  menuAlign = "end",
  menuOpen,
  defaultMenuOpen,
  onMenuOpenChange,
  container,
  disabled,
  className,
  style,
  ref,
  children,
  ...props
}: SplitButtonProps) {
  // The frame and the divider stay still; a pressed part shrinks inside them.
  const partClass = "rounded-none border-0 shadow-none focus-visible:relative focus-visible:z-10";
  return (
    <div
      ref={ref}
      data-slot="split-button"
      data-variant={variant}
      data-size={size}
      style={style}
      className={cn(
        "inline-flex items-stretch rounded-button border",
        frameClass[variant],
        className,
      )}
    >
      <Button
        data-slot="split-button-main"
        variant={variant}
        size={size}
        disabled={disabled}
        className={cn(partClass, "rounded-s-[calc(var(--merino-radius-button)-1px)]")}
        {...props}
      >
        {children}
      </Button>
      <span data-slot="split-button-divider" aria-hidden="true" className="w-px shrink-0" />
      <Menu.DropdownMenu
        open={menuOpen}
        defaultOpen={defaultMenuOpen}
        onOpenChange={onMenuOpenChange}
      >
        <Menu.DropdownMenuTrigger
          disabled={disabled}
          aria-label={menuLabel}
          render={
            <Button
              data-slot="split-button-trigger"
              variant={variant}
              size={size}
              iconOnly
              className={cn(partClass, "group rounded-e-[calc(var(--merino-radius-button)-1px)]")}
            />
          }
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="size-4 [transition:rotate_var(--merino-spring-toggle)] group-data-popup-open:[rotate:180deg]"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m4 6.5 4 4 4-4" />
          </svg>
        </Menu.DropdownMenuTrigger>
        <Menu.DropdownMenuContent align={menuAlign} side={menuSide} container={container}>
          {menu}
        </Menu.DropdownMenuContent>
      </Menu.DropdownMenu>
    </div>
  );
}
