"use client";

import {
  createContext,
  use,
  useEffect,
  useState,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
  type Ref,
} from "react";
import { useDirection } from "@base-ui/react/direction-provider";
import { Drawer as BaseDrawer } from "@base-ui/react/drawer";
import { cn, useElementDirection, type TextDirection, takeOpenerSurface } from "@merino-ui/core";

export type DrawerSide = "right" | "left" | "bottom" | "top";
export type DrawerSize = "sm" | "md" | "lg";

const SideContext = createContext<DrawerSide>("right");
const ModalContext = createContext(true);
/** True when the drawer was given snap points: the panel is then as tall as the page and an offset reveals part of it. */
const SnappedContext = createContext(false);
/** The panel tells the root, which renders no element of its own, the direction it is laid out in. */
const DirectionContext = createContext<(direction: TextDirection) => void>(() => {});

/** A snap point is a share of the viewport height (0 to 1), a pixel count above 1, or a string in px or rem. */
export type DrawerSnapPoint = number | string;

export interface DrawerProps {
  /** Controlled state. Pair with onOpenChange. */
  open?: boolean;
  /** Initial state when uncontrolled. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Set false to allow interacting with the page behind the drawer. Defaults to true. */
  modal?: boolean;
  /** Edge the drawer slides from; it is also the direction a swipe dismisses it. Defaults to right. */
  side?: DrawerSide;
  /**
   * Heights a bottom sheet rests at, such as `["20rem", 1]` for part and full height.
   * A share of the viewport from 0 to 1, a pixel count above 1, or a px or rem string.
   * Only a bottom drawer takes them. Without them the sheet is as tall as its content.
   */
  snapPoints?: DrawerSnapPoint[];
  /** Controlled snap point. Pair with onSnapPointChange. */
  snapPoint?: DrawerSnapPoint | null;
  /** Initial snap point when uncontrolled. Defaults to the first of snapPoints. */
  defaultSnapPoint?: DrawerSnapPoint | null;
  onSnapPointChange?: (snapPoint: DrawerSnapPoint | null) => void;
  children?: ReactNode;
}

/** The direction a swipe moves the panel to dismiss it: back towards its edge. */
const swipeDirection: Record<
  TextDirection,
  Record<DrawerSide, "right" | "left" | "down" | "up">
> = {
  ltr: { right: "right", left: "left", bottom: "down", top: "up" },
  rtl: { right: "left", left: "right", bottom: "down", top: "up" },
};

/** State holder for a drawer; it renders no element. Compose it with the parts below. */
export function Drawer({
  open,
  defaultOpen,
  onOpenChange,
  modal = true,
  side = "right",
  snapPoints,
  snapPoint,
  defaultSnapPoint,
  onSnapPointChange,
  children,
}: DrawerProps) {
  const snapped = side === "bottom" && snapPoints !== undefined && snapPoints.length > 0;
  const [direction, setDirection] = useState<TextDirection>(useDirection());
  return (
    <BaseDrawer.Root
      open={open}
      defaultOpen={defaultOpen}
      modal={modal}
      swipeDirection={swipeDirection[direction][side]}
      onOpenChange={onOpenChange ? (next) => onOpenChange(next) : undefined}
      {...(snapped
        ? {
            snapPoints,
            snapPoint,
            defaultSnapPoint: defaultSnapPoint ?? snapPoints[0] ?? null,
            onSnapPointChange: onSnapPointChange
              ? (next: DrawerSnapPoint | null) => onSnapPointChange(next)
              : undefined,
          }
        : {})}
    >
      <SideContext value={side}>
        <ModalContext value={modal}>
          <SnappedContext value={snapped}>
            <DirectionContext value={setDirection}>{children}</DirectionContext>
          </SnappedContext>
        </ModalContext>
      </SideContext>
    </BaseDrawer.Root>
  );
}

export interface DrawerTriggerProps extends Omit<
  BaseDrawer.Trigger.Props,
  "className" | "style" | "ref"
> {
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLButtonElement>;
}

/** Opens the drawer. Pass render={<Button />} to use your own button. */
export function DrawerTrigger({ className, ref, ...props }: DrawerTriggerProps) {
  return (
    <BaseDrawer.Trigger ref={ref} data-slot="drawer-trigger" className={className} {...props} />
  );
}

export interface DrawerContentProps extends Omit<
  BaseDrawer.Popup.Props,
  "className" | "style" | "ref" | "render"
> {
  size?: DrawerSize;
  /** Shows the close button in the corner. Defaults to true. */
  showClose?: boolean;
  /** Name of the close button in the corner. Defaults to "Close". */
  closeLabel?: string;
  /** Where the drawer mounts. Pass an element inside a themed subtree to inherit its theme. */
  container?: ComponentProps<typeof BaseDrawer.Portal>["container"];
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

const edgeClass: Record<DrawerSide, string> = {
  right: "inset-y-0 end-0 h-full rounded-s-overlay border-s",
  left: "inset-y-0 start-0 h-full rounded-e-overlay border-e",
  bottom: "inset-x-0 bottom-0 w-full rounded-t-overlay border-t",
  top: "inset-x-0 top-0 w-full rounded-b-overlay border-b",
};

/** Size caps the width of a side drawer and the height of a top or bottom one. */
const sizeClass: Record<DrawerSide, Record<DrawerSize, string>> = {
  right: { sm: "w-80 max-w-full", md: "w-96 max-w-full", lg: "w-[34rem] max-w-full" },
  left: { sm: "w-80 max-w-full", md: "w-96 max-w-full", lg: "w-[34rem] max-w-full" },
  bottom: { sm: "max-h-[40dvh]", md: "max-h-[60dvh]", lg: "max-h-[85dvh]" },
  top: { sm: "max-h-[40dvh]", md: "max-h-[60dvh]", lg: "max-h-[85dvh]" },
};

/** Where the panel rests before it enters and after it leaves, as a share of its own size. Full class names, so Tailwind finds them. */
const offscreen: Record<DrawerSide, string> = {
  right:
    "data-starting-style:[translate:calc(var(--merino-drawer-way)*100%)_0] data-ending-style:[translate:calc(var(--merino-drawer-way)*100%)_0]",
  left: "data-starting-style:[translate:calc(var(--merino-drawer-way)*-100%)_0] data-ending-style:[translate:calc(var(--merino-drawer-way)*-100%)_0]",
  bottom: "data-starting-style:[translate:0_100%] data-ending-style:[translate:0_100%]",
  top: "data-starting-style:[translate:0_-100%] data-ending-style:[translate:0_-100%]",
};

/**
 * A side drawer stands at the other edge of a right-to-left page. Not the direction read for the swipe:
 * the panel's first style already says where it comes in from. Not rtl:, for the reasons Switch's thumb gives.
 */
const wayClass =
  "[--merino-drawer-way:1] [&:is([dir=rtl],[dir=rtl]_*):not([dir=ltr],[dir=rtl]_[dir=ltr]_*)]:[--merino-drawer-way:-1]";

/**
 * With reduced motion the panel leaves from where it rests, so only its fade is seen. The tokens cannot
 * do this: the distance is a share of the panel, and a 0 ms slide would take it away before it fades.
 * The two variants match where the foundation reduces its tokens: the system setting, which a page's own
 * data-motion overrules, and a data-motion="reduced" ancestor.
 */
const reducedExit =
  "motion-reduce:[:root:not([data-motion])_&]:data-ending-style:[translate:none] in-data-[motion=reduced]:data-ending-style:[translate:none]";

/**
 * A snapped sheet is as tall as the page minus a top gap; the snap offset then pushes it down to its
 * resting height. The offset moves `transform`, the entrance moves `translate`, so the two never fight.
 * The move between heights is a layout move, so it rides the layout spring, which reduced motion
 * sets to 0 ms: the sheet then jumps to its new height, as slide-from-edge keeps a fade at most.
 * Below full height the sheet does not scroll: Base UI leaves an upward drag inside a scroll
 * container to that container, so content taller than the part height would scroll instead of
 * opening the sheet. At full height it scrolls, and a drag down from its top edge moves the sheet.
 */
const snappedClass = cn(
  "h-[calc(100dvh-var(--merino-drawer-top-gap))] max-h-none overflow-y-hidden data-expanded:overflow-y-auto",
  "[transform:translateY(calc(var(--drawer-snap-point-offset,0px)+var(--drawer-swipe-movement-y,0px)))]",
  "[padding-bottom:max(var(--merino-dialog-pad),calc(var(--drawer-snap-point-offset,0px)+var(--drawer-swipe-movement-y,0px)))]",
);

export function DrawerContent({
  size = "md",
  showClose = true,
  closeLabel = "Close",
  container,
  className,
  children,
  ref,
  ...props
}: DrawerContentProps) {
  const side = use(SideContext);
  const modal = use(ModalContext);
  const snapped = use(SnappedContext);
  const tellRoot = use(DirectionContext);
  const [direction, panelRef] = useElementDirection(useDirection(), ref);
  useEffect(() => tellRoot(direction), [tellRoot, direction]);
  return (
    <BaseDrawer.Portal container={container}>
      {modal ? (
        <BaseDrawer.Backdrop
          data-slot="drawer-backdrop"
          className={cn(
            "fixed inset-0 bg-scrim",
            "transition-opacity duration-(--merino-dur-slow) ease-(--merino-ease-enter)",
            "data-starting-style:opacity-0 data-ending-style:opacity-0 data-ending-style:duration-(--merino-exit-fade) data-ending-style:ease-(--merino-ease-exit)",
          )}
        />
      ) : null}
      <BaseDrawer.Viewport
        ref={takeOpenerSurface}
        data-slot="drawer-viewport"
        // It stays without a scrim, since Base UI hears the swipe here, so it lets presses through.
        className={cn("fixed inset-0", !modal && "pointer-events-none")}
      >
        <BaseDrawer.Popup
          ref={panelRef}
          data-slot="drawer"
          data-pane="float"
          data-side={side}
          data-size={size}
          data-snapped={snapped ? "" : undefined}
          // No data-swiping:transition-none here. Base UI turns transitions off inline during a drag and
          // measures the panel at release, already closing but still marked as swiping. With the class,
          // that read puts the panel at its closed style at once, and the exit never plays.
          className={cn(
            "fixed flex flex-col gap-(--merino-gap-stack) overflow-y-auto border-(--merino-overlay-border) bg-surface-overlay p-(--merino-dialog-pad) text-fg shadow-(--merino-dialog-shadow) [--merino-drawer-top-gap:1rem]",
            "[transform:translate(var(--drawer-swipe-movement-x,0px),var(--drawer-swipe-movement-y,0px))]",
            // The finger moves `transform`: left out of this list, a panel let go early jumps back to its place.
            "[transition:translate_var(--merino-spring-enter),transform_var(--merino-spring-layout),opacity_var(--merino-enter-fade)_var(--merino-ease-enter)]",
            "data-swiping:select-none focus-visible:shadow-(--merino-dialog-shadow)!",
            wayClass,
            offscreen[side],
            reducedExit,
            "data-starting-style:opacity-0 data-ending-style:opacity-0",
            "data-ending-style:[transition:translate_var(--merino-dur-slow)_var(--merino-ease-exit),opacity_var(--merino-exit-fade)_var(--merino-ease-exit)]",
            edgeClass[side],
            snapped ? snappedClass : sizeClass[side][size],
            // Only while open: a panel sliding out would still take presses meant for the page.
            !modal && "data-open:pointer-events-auto",
            className,
          )}
          {...props}
        >
          {snapped ? (
            <span
              aria-hidden="true"
              data-slot="drawer-grabber"
              className="mx-auto -mt-2 h-1 w-10 shrink-0 rounded-full bg-border-strong"
            />
          ) : null}
          {children}
          {showClose ? (
            <BaseDrawer.Close
              data-slot="drawer-close-icon"
              aria-label={closeLabel}
              className={cn(
                "absolute end-3 top-3 inline-flex size-(--merino-control-h-sm) cursor-pointer items-center justify-center rounded-button text-fg-muted",
                "transition-colors duration-(--merino-dur-fast) ease-(--merino-ease-standard) hover:bg-surface-hover hover:text-fg active:bg-surface-active",
                "pointer-coarse:size-(--merino-hit-min)",
              )}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                className="size-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              >
                <path d="m4 4 8 8M12 4l-8 8" />
              </svg>
            </BaseDrawer.Close>
          ) : null}
        </BaseDrawer.Popup>
      </BaseDrawer.Viewport>
    </BaseDrawer.Portal>
  );
}

export interface DrawerTitleProps extends Omit<
  BaseDrawer.Title.Props,
  "className" | "style" | "ref"
> {
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLHeadingElement>;
}

/** Names the drawer. Every drawer needs one. */
export function DrawerTitle({ className, ref, ...props }: DrawerTitleProps) {
  return (
    <BaseDrawer.Title
      ref={ref}
      data-slot="drawer-title"
      className={cn(
        "font-display pe-8 text-ui-lg leading-ui-title font-(--merino-weight-title) tracking-ui-title",
        className,
      )}
      {...props}
    />
  );
}

export interface DrawerDescriptionProps extends Omit<
  BaseDrawer.Description.Props,
  "className" | "style" | "ref"
> {
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLParagraphElement>;
}

export function DrawerDescription({ className, ref, ...props }: DrawerDescriptionProps) {
  return (
    <BaseDrawer.Description
      ref={ref}
      data-slot="drawer-description"
      className={cn("text-ui-base leading-ui-body text-fg-muted", className)}
      {...props}
    />
  );
}

export interface DrawerFooterProps extends ComponentProps<"div"> {
  ref?: Ref<HTMLDivElement>;
}

/** Row for the drawer's actions, pinned to the bottom of a side drawer; the primary action goes last. */
export function DrawerFooter({ className, ref, ...props }: DrawerFooterProps) {
  return (
    <div
      ref={ref}
      data-slot="drawer-footer"
      className={cn(
        "mt-auto flex flex-col-reverse gap-(--merino-gap-inline) pt-2 sm:flex-row sm:justify-end",
        className,
      )}
      {...props}
    />
  );
}

export interface DrawerCloseProps extends Omit<
  BaseDrawer.Close.Props,
  "className" | "style" | "ref"
> {
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLButtonElement>;
}

/** Closes the drawer. Pass render={<Button />} to use your own button. */
export function DrawerClose({ className, ref, ...props }: DrawerCloseProps) {
  return <BaseDrawer.Close ref={ref} data-slot="drawer-close" className={className} {...props} />;
}
