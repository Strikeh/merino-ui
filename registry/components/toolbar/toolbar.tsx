"use client";

import { createContext, useContext, type CSSProperties, type Ref } from "react";
import { DirectionProvider, useDirection } from "@base-ui/react/direction-provider";
import { Toolbar as BaseToolbar } from "@base-ui/react/toolbar";
import { cn, scrollToFocusedItem, useElementDirection, type ControlSize } from "@merino-ui/core";
import { Button, type ButtonVariant } from "../button/button";
import { Toggle, type ToggleProps } from "../toggle/toggle";

export type ToolbarLook = "inline" | "floating";

const ToolbarContext = createContext<{ size: ControlSize }>({ size: "sm" });

export interface ToolbarProps extends Omit<
  BaseToolbar.Root.Props,
  "className" | "style" | "ref" | "aria-label"
> {
  /** Names the toolbar for assistive technology, such as "Text formatting". */
  "aria-label": string;
  /** Inline sits in the page with a hairline; floating carries the raised shadow. Defaults to inline. */
  look?: ToolbarLook;
  /** Size of the items inside. Defaults to sm. */
  size?: ControlSize;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

/** A row of controls that is one Tab stop; arrow keys move between them. */
export function Toolbar({
  look = "inline",
  size = "sm",
  orientation = "horizontal",
  className,
  onFocus,
  ref,
  ...props
}: ToolbarProps) {
  const [direction, directionRef] = useElementDirection(useDirection(), ref);
  return (
    <ToolbarContext value={{ size }}>
      <DirectionProvider direction={direction}>
        <BaseToolbar.Root
          ref={directionRef}
          data-slot="toolbar"
          data-look={look}
          data-pane={look === "floating" ? "" : undefined}
          data-cover={look === "floating" ? "" : undefined}
          orientation={orientation}
          onFocus={(event) => {
            onFocus?.(event);
            scrollToFocusedItem(event);
          }}
          className={cn(
            "inline-flex items-center gap-1 rounded-card border p-1",
            orientation === "vertical" && "flex-col items-stretch",
            // The toolbar's own padding and border: room for the 4 px focus ring beside a scrolled-to
            // item. More would nudge the scroller each time an end item of a sticky toolbar takes focus.
            orientation === "vertical"
              ? "[&_:focus-visible]:scroll-my-[5px]"
              : "[&_:focus-visible]:scroll-mx-[5px]",
            look === "floating"
              ? "border-(--merino-control-edge) bg-sheet shadow-(--merino-dialog-shadow)"
              : "border-(--merino-control-edge) bg-fill",
            className,
          )}
          {...props}
        />
      </DirectionProvider>
    </ToolbarContext>
  );
}

export interface ToolbarButtonProps extends Omit<
  BaseToolbar.Button.Props,
  "className" | "style" | "ref" | "render"
> {
  variant?: ButtonVariant;
  /** Square control for an icon; it then needs an aria-label. */
  iconOnly?: boolean;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLButtonElement>;
}

/** A button in the toolbar, in the ghost look unless you pick another. */
export function ToolbarButton({
  variant = "ghost",
  iconOnly,
  className,
  ref,
  ...props
}: ToolbarButtonProps) {
  const { size } = useContext(ToolbarContext);
  return (
    <BaseToolbar.Button
      ref={ref}
      data-slot="toolbar-button"
      render={<Button variant={variant} size={size} iconOnly={iconOnly} />}
      className={className}
      {...props}
    />
  );
}

export type ToolbarToggleProps = Omit<ToggleProps, "size" | "render">;

/** A toggle in the toolbar: flat while off, tinted with a border while on. */
export function ToolbarToggle({ className, ...props }: ToolbarToggleProps) {
  const { size } = useContext(ToolbarContext);
  return (
    <Toggle
      data-slot="toolbar-toggle"
      size={size}
      render={<BaseToolbar.Button />}
      className={cn(
        "border-(--merino-control-edge) bg-transparent shadow-none hover:bg-fill-hover",
        className,
      )}
      {...props}
    />
  );
}

export interface ToolbarGroupProps extends Omit<
  BaseToolbar.Group.Props,
  "className" | "style" | "ref"
> {
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

/** Items that belong together, such as bold, italic and underline. */
export function ToolbarGroup({ className, ref, ...props }: ToolbarGroupProps) {
  return (
    <BaseToolbar.Group
      ref={ref}
      data-slot="toolbar-group"
      className={cn("inline-flex items-center gap-0.5", className)}
      {...props}
    />
  );
}

export interface ToolbarSeparatorProps extends Omit<
  BaseToolbar.Separator.Props,
  "className" | "style" | "ref"
> {
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

/** A hairline between groups. */
export function ToolbarSeparator({ className, ref, ...props }: ToolbarSeparatorProps) {
  return (
    <BaseToolbar.Separator
      ref={ref}
      data-slot="toolbar-separator"
      className={cn(
        "mx-0.5 w-px self-stretch bg-hairline data-[orientation=horizontal]:mx-0 data-[orientation=horizontal]:my-0.5 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-auto",
        className,
      )}
      {...props}
    />
  );
}

export interface ToolbarLinkProps extends Omit<
  BaseToolbar.Link.Props,
  "className" | "style" | "ref"
> {
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLAnchorElement>;
}

/** A link in the toolbar, reached with the arrow keys like the buttons. */
export function ToolbarLink({ className, ref, ...props }: ToolbarLinkProps) {
  const { size } = useContext(ToolbarContext);
  return (
    <BaseToolbar.Link
      ref={ref}
      data-slot="toolbar-link"
      data-size={size}
      className={cn(
        "inline-flex shrink-0 items-center rounded-button px-2 whitespace-nowrap text-accent-text underline decoration-accent-border underline-offset-4 hover:decoration-current",
        size === "sm"
          ? "h-(--merino-control-h-sm) text-ui-sm"
          : "h-(--merino-control-h-md) text-ui-base",
        "pointer-coarse:min-h-(--merino-hit-min)",
        className,
      )}
      {...props}
    />
  );
}
