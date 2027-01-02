"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
  type Ref,
} from "react";
import { DirectionProvider, useDirection } from "@base-ui/react/direction-provider";
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { cn, useElementDirection, takeOpenerSurface } from "@merino-ui/core";
import { Kbd } from "../kbd/kbd";

export type DropdownMenuSide = "top" | "right" | "bottom" | "left";
export type DropdownMenuAlign = "start" | "center" | "end";
export type DropdownMenuTone = "default" | "danger";

export interface DropdownMenuProps {
  /** Controlled state. Pair with onOpenChange. */
  open?: boolean;
  /** Initial state when uncontrolled. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Set false to leave the page interactive while the menu is open. Defaults to true. */
  modal?: boolean;
  children?: ReactNode;
}

/**
 * Controls that share a menu that is not modal hand it over while it stays open, and only this says
 * which one has it now. Kept through the close, so a leaving menu keeps its surface.
 */
const OpenerContext = createContext<Element | undefined>(undefined);

/** State holder for a menu; it renders no element. Compose it with the parts below. */
export function DropdownMenu({
  open,
  defaultOpen,
  onOpenChange,
  modal = true,
  children,
}: DropdownMenuProps) {
  const [opener, setOpener] = useState<Element>();
  return (
    <OpenerContext value={opener}>
      <BaseMenu.Root
        open={open}
        defaultOpen={defaultOpen}
        modal={modal}
        onOpenChange={(next, details) => {
          if (next) setOpener(details.trigger);
          onOpenChange?.(next);
        }}
      >
        {children}
      </BaseMenu.Root>
    </OpenerContext>
  );
}

/** State holder for a nested menu; place it inside a DropdownMenuContent. */
export function DropdownMenuSub({
  open,
  defaultOpen,
  onOpenChange,
  children,
}: Omit<DropdownMenuProps, "modal">) {
  const [opener, setOpener] = useState<Element>();
  return (
    // Its own, or the nested menu would read the control that opened the whole menu.
    <OpenerContext value={opener}>
      <BaseMenu.SubmenuRoot
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={(next, details) => {
          if (next) setOpener(details.trigger);
          onOpenChange?.(next);
        }}
      >
        {children}
      </BaseMenu.SubmenuRoot>
    </OpenerContext>
  );
}

export interface DropdownMenuTriggerProps extends Omit<
  BaseMenu.Trigger.Props,
  "className" | "style" | "ref"
> {
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLButtonElement>;
}

/** Opens the menu. Pass render={<Button />} to use your own button. */
export function DropdownMenuTrigger({ className, ref, ...props }: DropdownMenuTriggerProps) {
  return (
    <BaseMenu.Trigger
      ref={ref}
      data-slot="dropdown-menu-trigger"
      className={className}
      {...props}
    />
  );
}

const popupClass = cn(
  "relative min-w-44 max-w-[calc(100vw-1rem)] origin-(--transform-origin) rounded-menu border border-(--merino-overlay-border) bg-surface-overlay p-1 text-ui-base text-fg shadow-(--merino-dialog-shadow) outline-none focus-visible:shadow-(--merino-dialog-shadow)!",
  "[transition:opacity_var(--merino-enter-fade)_var(--merino-ease-enter),scale_var(--merino-spring-enter)]",
  "data-starting-style:scale-(--merino-enter-scale) data-starting-style:opacity-0",
  "data-ending-style:scale-(--merino-exit-scale) data-ending-style:opacity-0",
  "data-ending-style:[transition:opacity_var(--merino-exit-fade)_var(--merino-ease-exit),scale_var(--merino-exit-fade)_var(--merino-ease-exit)]",
);

export interface DropdownMenuContentProps extends Omit<
  BaseMenu.Popup.Props,
  "className" | "style" | "ref" | "render"
> {
  /** Preferred side of the trigger. Flips when there is no room. Defaults to bottom. */
  side?: DropdownMenuSide;
  align?: DropdownMenuAlign;
  /** Gap to the trigger in px. Defaults to 4. */
  sideOffset?: number;
  /** Where the menu mounts. Pass an element inside a themed subtree to inherit its theme. */
  container?: ComponentProps<typeof BaseMenu.Portal>["container"];
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

export function DropdownMenuContent({
  side = "bottom",
  align = "start",
  sideOffset = 4,
  container,
  className,
  ref,
  children,
  ...props
}: DropdownMenuContentProps) {
  const [direction, directionRef] = useElementDirection(useDirection(), ref);
  const opener = useContext(OpenerContext);
  // Stable until the opener changes: a new ref makes Base UI attach its positioner again.
  const surface = useCallback(
    (positioner: HTMLDivElement | null) => takeOpenerSurface(positioner, opener),
    [opener],
  );
  return (
    <BaseMenu.Portal container={container}>
      <BaseMenu.Positioner
        ref={surface}
        data-slot="dropdown-menu-positioner"
        side={side}
        align={align}
        sideOffset={sideOffset}
        collisionPadding={8}
        className="z-50 outline-none"
      >
        <BaseMenu.Popup
          ref={directionRef}
          data-slot="dropdown-menu"
          data-pane="float"
          className={cn(popupClass, className)}
          {...props}
        >
          <DirectionProvider direction={direction}>{children}</DirectionProvider>
        </BaseMenu.Popup>
      </BaseMenu.Positioner>
    </BaseMenu.Portal>
  );
}

export interface DropdownMenuSubContentProps extends Omit<
  DropdownMenuContentProps,
  "side" | "align"
> {
  side?: DropdownMenuSide;
  align?: DropdownMenuAlign;
}

/**
 * The panel of a nested menu. It opens to the right, or to the left where the page reads right to
 * left, and flips when there is no room.
 */
export function DropdownMenuSubContent({
  side,
  align = "start",
  sideOffset = 2,
  className,
  ...props
}: DropdownMenuSubContentProps) {
  const inlineEnd = useDirection() === "rtl" ? "left" : "right";
  return (
    <DropdownMenuContent
      side={side ?? inlineEnd}
      align={align}
      sideOffset={sideOffset}
      className={className}
      {...props}
    />
  );
}

const itemClass = cn(
  "relative flex min-h-(--merino-control-h-sm) items-center gap-2 rounded-menu-item px-2 text-ui-base leading-ui-body text-fg outline-none select-none",
  "pointer-coarse:min-h-(--merino-hit-min)",
  "transition-colors duration-(--merino-dur-fast) ease-(--merino-ease-standard)",
  "data-highlighted:bg-fill data-highlighted:text-fg data-highlighted:hover:bg-(--merino-menu-item-hover) forced-colors:data-highlighted:outline-2 forced-colors:data-highlighted:outline-solid forced-colors:data-highlighted:-outline-offset-2 forced-colors:data-highlighted:outline-[Highlight]",
  "data-disabled:cursor-not-allowed data-disabled:text-fg-disabled",
  "data-[tone=danger]:text-danger-text data-[tone=danger]:data-highlighted:bg-danger-subtle",
);

export interface DropdownMenuItemProps extends Omit<
  BaseMenu.Item.Props,
  "className" | "style" | "ref"
> {
  /** Use danger for a destructive command, such as Delete. */
  tone?: DropdownMenuTone;
  /** Icon before the label. Decorative: the label names the item. */
  icon?: ReactNode;
  /**
   * Shortcut hint shown at the end, such as "Mod D": ⌘D on a Mac and Ctrl D elsewhere. It documents a
   * shortcut; it does not create one.
   */
  shortcut?: string;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

export function DropdownMenuItem({
  tone = "default",
  icon,
  shortcut,
  className,
  children,
  ref,
  ...props
}: DropdownMenuItemProps) {
  return (
    <BaseMenu.Item
      ref={ref}
      data-slot="dropdown-menu-item"
      data-tone={tone}
      className={cn(itemClass, className)}
      {...props}
    >
      {icon ? (
        <span aria-hidden="true" className="inline-flex size-4 shrink-0 items-center">
          {icon}
        </span>
      ) : null}
      <span className="flex-1 truncate">{children}</span>
      {shortcut ? (
        <Kbd
          data-slot="dropdown-menu-shortcut"
          variant="plain"
          keys={shortcut}
          className="ms-6 text-fg-muted tabular-nums"
        />
      ) : null}
    </BaseMenu.Item>
  );
}

const checkIcon = (
  <svg
    aria-hidden="true"
    viewBox="0 0 16 16"
    className="size-4"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="m3.5 8.5 3 3 6-7" />
  </svg>
);

const dotIcon = (
  <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="currentColor">
    <circle cx="8" cy="8" r="2.5" />
  </svg>
);

export interface DropdownMenuCheckboxItemProps extends Omit<
  BaseMenu.CheckboxItem.Props,
  "className" | "style" | "ref" | "onCheckedChange"
> {
  /** Controlled state. Pair with onCheckedChange. */
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

export function DropdownMenuCheckboxItem({
  onCheckedChange,
  className,
  children,
  ref,
  ...props
}: DropdownMenuCheckboxItemProps) {
  return (
    <BaseMenu.CheckboxItem
      ref={ref}
      data-slot="dropdown-menu-checkbox-item"
      onCheckedChange={onCheckedChange ? (next) => onCheckedChange(next) : undefined}
      className={cn(itemClass, "ps-7", className)}
      {...props}
    >
      <span className="absolute inset-s-2 inline-flex size-4 items-center justify-center">
        <BaseMenu.CheckboxItemIndicator data-slot="dropdown-menu-indicator">
          {checkIcon}
        </BaseMenu.CheckboxItemIndicator>
      </span>
      {children}
    </BaseMenu.CheckboxItem>
  );
}

export interface DropdownMenuRadioGroupProps extends Omit<
  BaseMenu.RadioGroup.Props,
  "className" | "style" | "ref" | "onValueChange"
> {
  /** Controlled value. Pair with onValueChange. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

export function DropdownMenuRadioGroup({
  onValueChange,
  className,
  ref,
  ...props
}: DropdownMenuRadioGroupProps) {
  return (
    <BaseMenu.RadioGroup
      ref={ref}
      data-slot="dropdown-menu-radio-group"
      onValueChange={onValueChange ? (next) => onValueChange(String(next)) : undefined}
      className={className}
      {...props}
    />
  );
}

export interface DropdownMenuRadioItemProps extends Omit<
  BaseMenu.RadioItem.Props,
  "className" | "style" | "ref" | "value"
> {
  value: string;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

export function DropdownMenuRadioItem({
  className,
  children,
  ref,
  ...props
}: DropdownMenuRadioItemProps) {
  return (
    <BaseMenu.RadioItem
      ref={ref}
      data-slot="dropdown-menu-radio-item"
      className={cn(itemClass, "ps-7", className)}
      {...props}
    >
      <span className="absolute inset-s-2 inline-flex size-4 items-center justify-center">
        <BaseMenu.RadioItemIndicator data-slot="dropdown-menu-indicator">
          {dotIcon}
        </BaseMenu.RadioItemIndicator>
      </span>
      {children}
    </BaseMenu.RadioItem>
  );
}

export interface DropdownMenuSubTriggerProps extends Omit<
  BaseMenu.SubmenuTrigger.Props,
  "className" | "style" | "ref"
> {
  icon?: ReactNode;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

/** The item that opens a nested menu. Place it inside DropdownMenuSub. */
export function DropdownMenuSubTrigger({
  icon,
  className,
  children,
  ref,
  ...props
}: DropdownMenuSubTriggerProps) {
  return (
    <BaseMenu.SubmenuTrigger
      ref={ref}
      data-slot="dropdown-menu-sub-trigger"
      className={cn(itemClass, "data-popup-open:bg-(--merino-menu-item-hover)", className)}
      {...props}
    >
      {icon ? (
        <span aria-hidden="true" className="inline-flex size-4 shrink-0 items-center">
          {icon}
        </span>
      ) : null}
      <span className="flex-1 truncate">{children}</span>
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        className="size-4 shrink-0 text-fg-muted [[dir=rtl]_&:not([dir=rtl]_[dir=ltr]_*)]:[rotate:180deg]"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m6 4 4 4-4 4" />
      </svg>
    </BaseMenu.SubmenuTrigger>
  );
}

export interface DropdownMenuGroupProps extends Omit<
  BaseMenu.Group.Props,
  "className" | "style" | "ref"
> {
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

/** Groups items under a DropdownMenuLabel. */
export function DropdownMenuGroup({ className, ref, ...props }: DropdownMenuGroupProps) {
  return (
    <BaseMenu.Group ref={ref} data-slot="dropdown-menu-group" className={className} {...props} />
  );
}

export interface DropdownMenuLabelProps extends Omit<
  BaseMenu.GroupLabel.Props,
  "className" | "style" | "ref"
> {
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

/** Names a DropdownMenuGroup. */
export function DropdownMenuLabel({ className, ref, ...props }: DropdownMenuLabelProps) {
  return (
    <BaseMenu.GroupLabel
      ref={ref}
      data-slot="dropdown-menu-label"
      className={cn(
        "px-2 pt-1.5 pb-1 text-ui-xs font-(--merino-weight-medium) tracking-ui-body text-fg-muted",
        className,
      )}
      {...props}
    />
  );
}

export interface DropdownMenuSeparatorProps extends Omit<
  ComponentProps<typeof BaseMenu.Separator>,
  "className" | "style" | "ref"
> {
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

export function DropdownMenuSeparator({ className, ref, ...props }: DropdownMenuSeparatorProps) {
  return (
    <BaseMenu.Separator
      ref={ref}
      data-slot="dropdown-menu-separator"
      className={cn("-mx-1 my-1 h-px bg-hairline", className)}
      {...props}
    />
  );
}
