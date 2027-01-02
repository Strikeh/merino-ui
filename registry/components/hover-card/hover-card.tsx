"use client";

import {
  createContext,
  useContext,
  useId,
  useState,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
  type Ref,
} from "react";
import { PreviewCard as BasePreviewCard } from "@base-ui/react/preview-card";
import { cn, takeOpenerSurface } from "@merino-ui/core";

export type HoverCardSize = "sm" | "md" | "lg";
export type HoverCardSide = "top" | "right" | "bottom" | "left";
export type HoverCardAlign = "start" | "center" | "end";

export interface HoverCardProps {
  /** Controlled state. Pair with onOpenChange. */
  open?: boolean;
  /** Initial state when uncontrolled. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: ReactNode;
}

/** Marks the triggers of one root, so its popup can tell its own from another's. */
const OwnerContext = createContext("");

/**
 * Links that share the root hand the card over while it stays open, and only this says which one
 * has it now. Kept through the close, so a leaving card keeps its surface.
 */
const OpenerContext = createContext<Element | undefined>(undefined);

/** State holder for a hover card; it renders no element. Compose it with the parts below. */
export function HoverCard({ open, defaultOpen, onOpenChange, children }: HoverCardProps) {
  const owner = useId();
  const [opener, setOpener] = useState<Element>();
  return (
    <OwnerContext value={owner}>
      <OpenerContext value={opener}>
        <BasePreviewCard.Root
          open={open}
          defaultOpen={defaultOpen}
          onOpenChange={(next, details) => {
            if (next) setOpener(details.trigger);
            onOpenChange?.(next);
          }}
        >
          {children}
        </BasePreviewCard.Root>
      </OpenerContext>
    </OwnerContext>
  );
}

export interface HoverCardTriggerProps extends Omit<
  BasePreviewCard.Trigger.Props,
  "className" | "style" | "ref"
> {
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLAnchorElement>;
}

/**
 * The link that owns the card. It opens after `delay` ms of hover and as soon as it takes focus;
 * `delay` defaults to 600 and `closeDelay` to 300.
 */
export function HoverCardTrigger({ className, ref, ...props }: HoverCardTriggerProps) {
  return (
    <BasePreviewCard.Trigger
      ref={ref}
      data-slot="hover-card-trigger"
      data-popup-owner={useContext(OwnerContext)}
      className={className}
      {...props}
    />
  );
}

export interface HoverCardContentProps extends Omit<
  BasePreviewCard.Popup.Props,
  "className" | "style" | "ref" | "render"
> {
  /** Width. Defaults to md. */
  size?: HoverCardSize;
  /** Preferred side of the trigger. Flips when there is no room. Defaults to bottom. */
  side?: HoverCardSide;
  align?: HoverCardAlign;
  /** Gap to the trigger in px. Defaults to 8. */
  sideOffset?: number;
  /** Shows a small arrow pointing at the trigger. Defaults to false. */
  arrow?: boolean;
  /** Where the card mounts. Pass an element inside a themed subtree to inherit its theme. */
  container?: ComponentProps<typeof BasePreviewCard.Portal>["container"];
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

const sizeClass: Record<HoverCardSize, string> = {
  sm: "w-60",
  md: "w-72",
  lg: "w-96",
};

export function HoverCardContent({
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
}: HoverCardContentProps) {
  const owner = useContext(OwnerContext);
  const opener = useContext(OpenerContext);
  return (
    <BasePreviewCard.Portal container={container}>
      <BasePreviewCard.Positioner
        ref={(positioner) =>
          takeOpenerSurface(
            positioner,
            opener ??
              (() =>
                positioner?.ownerDocument.querySelector(
                  `[data-popup-owner="${owner}"][data-popup-open]`,
                )),
          )
        }
        data-slot="hover-card-positioner"
        side={side}
        align={align}
        sideOffset={sideOffset}
        collisionPadding={8}
        className="z-50"
      >
        <BasePreviewCard.Popup
          ref={ref}
          data-slot="hover-card"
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
            <BasePreviewCard.Arrow
              data-slot="hover-card-arrow"
              className={cn(
                "flex size-2.5 items-center justify-center",
                "data-[side=bottom]:-top-[6px] data-[side=top]:-bottom-[6px] data-[side=left]:-right-[6px] data-[side=right]:-left-[6px]",
              )}
            >
              <span
                aria-hidden="true"
                className="block size-2.5 [rotate:45deg] rounded-tl-[2px] border-t border-l border-(--merino-overlay-border) bg-surface-overlay shadow-[-1px_-1px_1px_0_var(--merino-hairline)] in-data-[side=top]:[rotate:225deg] in-data-[side=left]:[rotate:135deg] in-data-[side=right]:[rotate:-45deg]"
              />
            </BasePreviewCard.Arrow>
          ) : null}
          {children}
        </BasePreviewCard.Popup>
      </BasePreviewCard.Positioner>
    </BasePreviewCard.Portal>
  );
}
