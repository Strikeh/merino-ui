"use client";

import type { ComponentProps, CSSProperties, ReactNode, Ref } from "react";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { cn } from "@merino-ui/core";

export type PopoverSize = "sm" | "md" | "lg";
export type PopoverSide = "top" | "right" | "bottom" | "left";
export type PopoverAlign = "start" | "center" | "end";

export interface PopoverProps {
  /** Controlled state. Pair with onOpenChange. */
  open?: boolean;
  /** Initial state when uncontrolled. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Set true to trap focus and block the page behind. Defaults to false. */
  modal?: boolean;
  children?: ReactNode;
}

/** State holder for a popover; it renders no element. Compose it with the parts below. */
export function Popover({
  open,
  defaultOpen,
  onOpenChange,
  modal = false,
  children,
}: PopoverProps) {
  return (
    <BasePopover.Root
      open={open}
      defaultOpen={defaultOpen}
      modal={modal}
      onOpenChange={onOpenChange ? (next) => onOpenChange(next) : undefined}
    >
      {children}
    </BasePopover.Root>
  );
}

export interface PopoverTriggerProps extends Omit<
  BasePopover.Trigger.Props,
  "className" | "style" | "ref"
> {
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLButtonElement>;
}

/** Opens the popover. Pass render={<Button />} to use your own button. */
export function PopoverTrigger({ className, ref, ...props }: PopoverTriggerProps) {
  return (
    <BasePopover.Trigger ref={ref} data-slot="popover-trigger" className={className} {...props} />
  );
}

export interface PopoverContentProps extends Omit<
  BasePopover.Popup.Props,
  "className" | "style" | "ref" | "render"
> {
  /** Maximum width. Defaults to md. */
  size?: PopoverSize;
  /** Preferred side of the trigger. Flips when there is no room. Defaults to bottom. */
  side?: PopoverSide;
  align?: PopoverAlign;
  /** Gap to the trigger in px. Defaults to 8. */
  sideOffset?: number;
  /** Shows a small arrow pointing at the trigger. Defaults to false. */
  arrow?: boolean;
  /** Where the popover mounts. Pass an element inside a themed subtree to inherit its theme. */
  container?: ComponentProps<typeof BasePopover.Portal>["container"];
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

const sizeClass: Record<PopoverSize, string> = {
  sm: "w-60",
  md: "w-80",
  lg: "w-[26rem]",
};

export function PopoverContent({
  size = "md",
  side = "bottom",
  align = "center",
  sideOffset = 8,
  arrow = false,
  container,
  className,
  children,
  ref,
  ...props
}: PopoverContentProps) {
  return (
    <BasePopover.Portal container={container}>
      <BasePopover.Positioner
        data-slot="popover-positioner"
        side={side}
        align={align}
        sideOffset={sideOffset}
        collisionPadding={8}
        className="z-50"
      >
        <BasePopover.Popup
          ref={ref}
          data-slot="popover"
          data-size={size}
          className={cn(
            "relative flex max-w-[calc(100vw-1rem)] origin-(--transform-origin) flex-col gap-(--merino-gap-inline) rounded-overlay border border-(--merino-overlay-border) bg-surface-overlay p-4 text-ui-base text-fg shadow-(--merino-dialog-shadow)",
            "[transition:opacity_var(--merino-enter-fade)_var(--merino-ease-enter),scale_var(--merino-spring-enter)]",
            "data-starting-style:scale-(--merino-enter-scale) data-starting-style:opacity-0",
            "data-ending-style:scale-(--merino-exit-scale) data-ending-style:opacity-0",
            "data-ending-style:[transition:opacity_var(--merino-exit-fade)_var(--merino-ease-exit),scale_var(--merino-exit-fade)_var(--merino-ease-exit)]",
            sizeClass[size],
            className,
          )}
          {...props}
        >
          {arrow ? (
            <BasePopover.Arrow
              data-slot="popover-arrow"
              className={cn(
                "flex size-2.5 items-center justify-center",
                "data-[side=bottom]:-top-[6px] data-[side=top]:-bottom-[6px] data-[side=left]:-right-[6px] data-[side=right]:-left-[6px]",
              )}
            >
              <span
                aria-hidden="true"
                className="block size-2.5 [rotate:45deg] rounded-tl-[2px] border-t border-l border-(--merino-overlay-border) bg-surface-overlay in-data-[side=top]:[rotate:225deg] in-data-[side=left]:[rotate:135deg] in-data-[side=right]:[rotate:-45deg]"
              />
            </BasePopover.Arrow>
          ) : null}
          {children}
        </BasePopover.Popup>
      </BasePopover.Positioner>
    </BasePopover.Portal>
  );
}

export interface PopoverTitleProps extends Omit<
  BasePopover.Title.Props,
  "className" | "style" | "ref"
> {
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLHeadingElement>;
}

/** Names the popover for assistive technology. */
export function PopoverTitle({ className, ref, ...props }: PopoverTitleProps) {
  return (
    <BasePopover.Title
      ref={ref}
      data-slot="popover-title"
      className={cn(
        "text-ui-base leading-ui-title font-(--merino-weight-title) tracking-ui-title",
        className,
      )}
      {...props}
    />
  );
}

export interface PopoverDescriptionProps extends Omit<
  BasePopover.Description.Props,
  "className" | "style" | "ref"
> {
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLParagraphElement>;
}

export function PopoverDescription({ className, ref, ...props }: PopoverDescriptionProps) {
  return (
    <BasePopover.Description
      ref={ref}
      data-slot="popover-description"
      className={cn("text-ui-sm leading-ui-body text-fg-muted", className)}
      {...props}
    />
  );
}

export interface PopoverCloseProps extends Omit<
  BasePopover.Close.Props,
  "className" | "style" | "ref"
> {
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLButtonElement>;
}

/** Closes the popover. Pass render={<Button />} to use your own button. */
export function PopoverClose({ className, ref, ...props }: PopoverCloseProps) {
  return <BasePopover.Close ref={ref} data-slot="popover-close" className={className} {...props} />;
}
