"use client";

import {
  createContext,
  useContext,
  useId,
  type ComponentProps,
  type CSSProperties,
  type Ref,
} from "react";
import { ContextMenu as BaseContextMenu } from "@base-ui/react/context-menu";
import { DirectionProvider, useDirection } from "@base-ui/react/direction-provider";
import { cn, useElementDirection, takeOpenerSurface } from "@merino-ui/core";
import * as Dropdown from "../dropdown-menu/dropdown-menu";

export type ContextMenuSide = "top" | "right" | "bottom" | "left";
export type ContextMenuAlign = "start" | "center" | "end";
export type ContextMenuTone = Dropdown.DropdownMenuTone;

export type ContextMenuProps = Omit<Dropdown.DropdownMenuProps, "modal">;

/** Marks the triggers of one root, so its popup can tell its own from another's. */
const OwnerContext = createContext("");

/** State holder for a context menu; it renders no element. Compose it with the parts below. */
export function ContextMenu({ open, defaultOpen, onOpenChange, children }: ContextMenuProps) {
  const owner = useId();
  return (
    <OwnerContext value={owner}>
      <BaseContextMenu.Root
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange ? (next) => onOpenChange(next) : undefined}
      >
        {children}
      </BaseContextMenu.Root>
    </OwnerContext>
  );
}

/** State holder for a nested menu; place it inside a ContextMenuContent. */
export const ContextMenuSub = Dropdown.DropdownMenuSub;

export interface ContextMenuTriggerProps extends Omit<
  BaseContextMenu.Trigger.Props,
  "className" | "style" | "ref"
> {
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

/**
 * The area that opens the menu on right click or long press. It takes Tab focus, so the keyboard's
 * context-menu key or Shift+F10 opens the menu there too. Give it an aria-label when it has no text.
 */
export function ContextMenuTrigger({ className, ref, ...props }: ContextMenuTriggerProps) {
  return (
    <BaseContextMenu.Trigger
      ref={ref}
      data-slot="context-menu-trigger"
      data-popup-owner={useContext(OwnerContext)}
      tabIndex={0}
      className={cn("rounded-control", className)}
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

export interface ContextMenuContentProps extends Omit<
  BaseContextMenu.Popup.Props,
  "className" | "style" | "ref" | "render"
> {
  /** Preferred side of the pointer. Flips when there is no room. Defaults to bottom. */
  side?: ContextMenuSide;
  align?: ContextMenuAlign;
  /** Gap to the pointer in px. Defaults to 2. */
  sideOffset?: number;
  /** Where the menu mounts. Pass an element inside a themed subtree to inherit its theme. */
  container?: ComponentProps<typeof BaseContextMenu.Portal>["container"];
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

export function ContextMenuContent({
  side = "bottom",
  align = "start",
  sideOffset = 2,
  container,
  className,
  ref,
  children,
  ...props
}: ContextMenuContentProps) {
  const [direction, directionRef] = useElementDirection(useDirection(), ref);
  const owner = useContext(OwnerContext);
  return (
    <BaseContextMenu.Portal container={container}>
      <BaseContextMenu.Positioner
        ref={(positioner) =>
          takeOpenerSurface(positioner, () =>
            positioner?.ownerDocument.querySelector(
              `[data-popup-owner="${owner}"][data-popup-open]`,
            ),
          )
        }
        data-slot="context-menu-positioner"
        side={side}
        align={align}
        sideOffset={sideOffset}
        collisionPadding={8}
        className="z-50 outline-none"
      >
        <BaseContextMenu.Popup
          ref={directionRef}
          data-slot="context-menu"
          className={cn(popupClass, className)}
          {...props}
        >
          <DirectionProvider direction={direction}>{children}</DirectionProvider>
        </BaseContextMenu.Popup>
      </BaseContextMenu.Positioner>
    </BaseContextMenu.Portal>
  );
}

/**
 * The panel of a nested menu. It opens to the right, or to the left where the page reads right to
 * left, and flips when there is no room.
 */
export function ContextMenuSubContent({ side, sideOffset = 2, ...props }: ContextMenuContentProps) {
  const inlineEnd = useDirection() === "rtl" ? "left" : "right";
  // No trigger owns a submenu: its own item names it, which the surface helper reads.
  return (
    <OwnerContext value="">
      <ContextMenuContent side={side ?? inlineEnd} sideOffset={sideOffset} {...props} />
    </OwnerContext>
  );
}

export type ContextMenuItemProps = Dropdown.DropdownMenuItemProps;

/** One command. It takes an icon, a shortcut hint and tone="danger", like the dropdown menu's item. */
export function ContextMenuItem(props: ContextMenuItemProps) {
  return <Dropdown.DropdownMenuItem data-slot="context-menu-item" {...props} />;
}

export type ContextMenuCheckboxItemProps = Dropdown.DropdownMenuCheckboxItemProps;

export function ContextMenuCheckboxItem(props: ContextMenuCheckboxItemProps) {
  return <Dropdown.DropdownMenuCheckboxItem data-slot="context-menu-checkbox-item" {...props} />;
}

export type ContextMenuRadioGroupProps = Dropdown.DropdownMenuRadioGroupProps;

export function ContextMenuRadioGroup(props: ContextMenuRadioGroupProps) {
  return <Dropdown.DropdownMenuRadioGroup data-slot="context-menu-radio-group" {...props} />;
}

export type ContextMenuRadioItemProps = Dropdown.DropdownMenuRadioItemProps;

export function ContextMenuRadioItem(props: ContextMenuRadioItemProps) {
  return <Dropdown.DropdownMenuRadioItem data-slot="context-menu-radio-item" {...props} />;
}

export type ContextMenuSubTriggerProps = Dropdown.DropdownMenuSubTriggerProps;

/** The item that opens a nested menu. Place it inside ContextMenuSub. */
export function ContextMenuSubTrigger(props: ContextMenuSubTriggerProps) {
  return <Dropdown.DropdownMenuSubTrigger data-slot="context-menu-sub-trigger" {...props} />;
}

export type ContextMenuGroupProps = Dropdown.DropdownMenuGroupProps;

/** Groups items under a ContextMenuLabel. */
export function ContextMenuGroup(props: ContextMenuGroupProps) {
  return <Dropdown.DropdownMenuGroup data-slot="context-menu-group" {...props} />;
}

export type ContextMenuLabelProps = Dropdown.DropdownMenuLabelProps;

/** Names a ContextMenuGroup. */
export function ContextMenuLabel(props: ContextMenuLabelProps) {
  return <Dropdown.DropdownMenuLabel data-slot="context-menu-label" {...props} />;
}

export type ContextMenuSeparatorProps = Dropdown.DropdownMenuSeparatorProps;

export function ContextMenuSeparator(props: ContextMenuSeparatorProps) {
  return <Dropdown.DropdownMenuSeparator data-slot="context-menu-separator" {...props} />;
}
