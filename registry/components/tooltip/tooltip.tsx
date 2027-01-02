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
import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import { cn, takeOpenerSurface } from "@merino-ui/core";
import { Kbd, type KbdProps } from "../kbd/kbd";

export type TooltipSide = "top" | "right" | "bottom" | "left";
export type TooltipAlign = "start" | "center" | "end";

export interface TooltipProviderProps {
  /** Milliseconds before the first tooltip opens on hover. Defaults to 400. */
  delay?: number;
  /** Milliseconds before a tooltip closes after the pointer leaves. Defaults to 0. */
  closeDelay?: number;
  /** While a tooltip was open this recently, the next opens with no delay. Defaults to 400. */
  timeout?: number;
  children?: ReactNode;
}

/** Shares one delay between the tooltips below it, so moving along a toolbar feels continuous. */
export function TooltipProvider({
  delay = 400,
  closeDelay = 0,
  timeout = 400,
  children,
}: TooltipProviderProps) {
  return (
    <BaseTooltip.Provider delay={delay} closeDelay={closeDelay} timeout={timeout}>
      {children}
    </BaseTooltip.Provider>
  );
}

export interface TooltipProps {
  /** Controlled state. Pair with onOpenChange. */
  open?: boolean;
  /** Initial state when uncontrolled. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Stops the tooltip from opening. */
  disabled?: boolean;
  children?: ReactNode;
}

/** Base UI sets neither role nor aria-describedby, so the parts share the open state and an id here. */
const TooltipContext = createContext<{ id: string; open: boolean; opener?: Element } | null>(null);

/** State holder for one tooltip; it renders no element. */
export function Tooltip({ open, defaultOpen, onOpenChange, disabled, children }: TooltipProps) {
  const id = useId();
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen ?? false);
  // Controls that share the root hand the popup over while it stays open, and only this says which
  // one has it now. Kept through the close, so a leaving popup keeps its surface.
  const [opener, setOpener] = useState<Element>();
  return (
    <TooltipContext value={{ id, open: open ?? uncontrolledOpen, opener }}>
      <BaseTooltip.Root
        open={open}
        defaultOpen={defaultOpen}
        disabled={disabled}
        onOpenChange={(next, details) => {
          if (next) setOpener(details.trigger);
          setUncontrolledOpen(next);
          onOpenChange?.(next);
        }}
      >
        {children}
      </BaseTooltip.Root>
    </TooltipContext>
  );
}

export interface TooltipTriggerProps extends Omit<
  BaseTooltip.Trigger.Props,
  "className" | "style" | "ref"
> {
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLButtonElement>;
}

/** The element that owns the tooltip. Pass render={<Button />} to use your own control. */
export function TooltipTrigger({ className, ref, ...props }: TooltipTriggerProps) {
  const tooltip = useContext(TooltipContext);
  return (
    <BaseTooltip.Trigger
      ref={ref}
      data-slot="tooltip-trigger"
      aria-describedby={tooltip?.open ? tooltip.id : undefined}
      // The popup finds its opener by this where a caller leaves the description off, so the
      // popup still takes that control's surface without the name being announced twice.
      data-tooltip-owner={tooltip?.open ? tooltip.id : undefined}
      className={className}
      {...props}
    />
  );
}

export interface TooltipContentProps extends Omit<
  BaseTooltip.Popup.Props,
  "className" | "style" | "ref" | "render"
> {
  side?: TooltipSide;
  align?: TooltipAlign;
  /** Gap in px between trigger and tooltip. Defaults to 8. */
  sideOffset?: number;
  /** Shows a small arrow pointing at the trigger. Defaults to false. */
  arrow?: boolean;
  /** Where the tooltip mounts. Pass an element inside a themed subtree to inherit its theme. */
  container?: ComponentProps<typeof BaseTooltip.Portal>["container"];
  /** Points at this element instead of a trigger, such as the square of a chart under the pointer. */
  anchor?: ComponentProps<typeof BaseTooltip.Positioner>["anchor"];
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

export function TooltipContent({
  side = "top",
  align = "center",
  sideOffset = 8,
  arrow = false,
  container,
  anchor,
  className,
  children,
  ref,
  ...props
}: TooltipContentProps) {
  const tooltip = useContext(TooltipContext);
  return (
    <BaseTooltip.Portal container={container}>
      <BaseTooltip.Positioner
        ref={(positioner) =>
          takeOpenerSurface(
            positioner,
            anchor ??
              tooltip?.opener ??
              (() => {
                const own = `[data-tooltip-owner="${tooltip?.id}"]`;
                const page = positioner?.ownerDocument;
                // Controls that share a tooltip all carry the mark; only the one that opened it
                // says its popup is open.
                return page?.querySelector(`${own}[data-popup-open]`) ?? page?.querySelector(own);
              }),
          )
        }
        data-slot="tooltip-positioner"
        side={side}
        align={align}
        sideOffset={sideOffset}
        anchor={anchor}
        // One tooltip for many small elements lies over their neighbours, so it lets the pointer reach them.
        className={cn("z-50", anchor && "pointer-events-none")}
      >
        <BaseTooltip.Popup
          ref={ref}
          data-slot="tooltip"
          data-pane="float"
          role="tooltip"
          id={tooltip?.id}
          className={cn(
            "flex max-w-64 items-center gap-2 rounded-control bg-fg px-2.5 py-1.5 text-ui-sm leading-ui-body font-(--merino-weight-medium) text-fg-inverse shadow-ui-md",
            "origin-(--transform-origin) [transition:opacity_var(--merino-enter-fade)_var(--merino-ease-enter),scale_var(--merino-spring-enter)]",
            "data-starting-style:scale-(--merino-enter-scale) data-starting-style:opacity-0",
            "data-ending-style:scale-(--merino-exit-scale) data-ending-style:opacity-0",
            "data-ending-style:[transition:opacity_var(--merino-exit-fade)_var(--merino-ease-exit),scale_var(--merino-exit-fade)_var(--merino-ease-exit)]",
            className,
          )}
          {...props}
        >
          {children}
          {arrow ? (
            <BaseTooltip.Arrow
              data-slot="tooltip-arrow"
              className={cn(
                "flex size-2 items-center justify-center",
                "data-[side=top]:-bottom-1 data-[side=bottom]:-top-1 data-[side=left]:-right-1 data-[side=right]:-left-1",
              )}
            >
              <span
                aria-hidden="true"
                className="block size-2 [rotate:45deg] rounded-[1px] bg-fg"
              />
            </BaseTooltip.Arrow>
          ) : null}
        </BaseTooltip.Popup>
      </BaseTooltip.Positioner>
    </BaseTooltip.Portal>
  );
}

export type TooltipShortcutProps = Omit<KbdProps, "variant">;

/** A key hint inside the tooltip: keys="Mod K" is ⌘K on a Mac and Ctrl K elsewhere. */
export function TooltipShortcut({ className, ...props }: TooltipShortcutProps) {
  return (
    <Kbd
      variant="plain"
      data-slot="tooltip-shortcut"
      className={cn(
        "rounded-xs border border-(--merino-control-edge) bg-fg-inverse/15 px-1 leading-ui-body text-fg-inverse/80",
        className,
      )}
      {...props}
    />
  );
}
