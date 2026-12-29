"use client";

import {
  Children,
  Fragment,
  createContext,
  isValidElement,
  useContext,
  useState,
  type CSSProperties,
  type ReactNode,
  type Ref,
} from "react";
import { DirectionProvider, useDirection } from "@base-ui/react/direction-provider";
import { Toggle as BaseToggle } from "@base-ui/react/toggle";
import { ToggleGroup as BaseToggleGroup } from "@base-ui/react/toggle-group";
import { cn, useElementDirection, type ControlSize } from "@merino-ui/core";

const sizeClass: Record<ControlSize, { box: string; icon: string }> = {
  sm: {
    box: "h-(--merino-control-h-sm) px-(--merino-control-px-sm) text-ui-sm",
    icon: "size-(--merino-control-h-sm)",
  },
  md: {
    box: "h-(--merino-control-h-md) px-(--merino-control-px-md) text-ui-base",
    icon: "size-(--merino-control-h-md)",
  },
  lg: {
    box: "h-(--merino-control-h-lg) px-(--merino-control-px-lg) text-ui-base",
    icon: "size-(--merino-control-h-lg)",
  },
};

// The same press as Button: the pressed part shrinks to --merino-button-press-scale, and the tokens
// turn the scale into 1 under reduced motion.
const pressClass = cn(
  "transition-[background-color,border-color,box-shadow,scale] duration-(--merino-dur-fast) ease-(--merino-ease-standard)",
  "not-data-disabled:active:scale-(--merino-button-press-scale) not-data-disabled:active:duration-(--merino-button-press-in) not-data-disabled:active:ease-(--merino-button-press-ease)",
);

const baseClass = cn(
  // Forced colours drop the fill and the shadow that show the pressed state, and paint every edge alike.
  "forced-colors:data-pressed:forced-color-adjust-none forced-colors:data-pressed:border-[Highlight]! forced-colors:data-pressed:bg-[Highlight]! forced-colors:data-pressed:text-[HighlightText]! forced-colors:data-pressed:focus-visible:outline-2! forced-colors:data-pressed:focus-visible:-outline-offset-4! forced-colors:data-pressed:focus-visible:outline-[HighlightText]!",
  "relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-(--merino-gap-inline) font-medium whitespace-nowrap select-none",
  "pointer-coarse:min-h-(--merino-hit-min)",
  "data-disabled:cursor-not-allowed data-disabled:text-fg-disabled",
  pressClass,
);

// A toggle on its own has no bar to rise from, so its on state is a fill, accent text and a border
// from the track-on token, which the contrast sweep holds to 3:1 against the surface.
const looseClass = cn(
  "rounded-button border border-(--merino-button-secondary-border) bg-(--merino-button-secondary-bg) text-fg shadow-(--merino-button-shadow) hover:bg-[color-mix(in_oklab,var(--merino-button-secondary-bg),var(--merino-fg)_4%)]",
  "data-pressed:border-track-on data-pressed:bg-accent-subtle data-pressed:text-accent-text data-pressed:shadow-none data-pressed:hover:bg-accent-subtle-hover",
  "data-disabled:border-(--merino-control-edge) data-disabled:bg-fill data-disabled:shadow-none",
);

export interface ToggleProps extends Omit<
  BaseToggle.Props,
  "className" | "style" | "ref" | "onPressedChange" | "children" | "value"
> {
  size?: ControlSize;
  /** Square control for an icon; it then needs an aria-label. */
  iconOnly?: boolean;
  /** Controlled state. Pair with onPressedChange. */
  pressed?: boolean;
  /** Initial state when uncontrolled. */
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  /** Shown instead of the children while pressed, such as "Muted" for "Mute". */
  pressedLabel?: ReactNode;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLButtonElement>;
}

/** A button that stays on until it is pressed again. */
export function Toggle({
  size = "md",
  iconOnly = false,
  pressed,
  defaultPressed,
  onPressedChange,
  pressedLabel,
  children,
  className,
  render,
  nativeButton,
  ref,
  ...props
}: ToggleProps) {
  const [inner, setInner] = useState(defaultPressed ?? false);
  const isPressed = pressed ?? inner;
  return (
    <BaseToggle
      ref={ref}
      data-slot="toggle"
      data-size={size}
      render={render}
      // A rendered link or other element is not a native button; the toolbar's item is one.
      nativeButton={
        nativeButton ??
        !(isValidElement(render) && typeof render.type === "string" && render.type !== "button")
      }
      pressed={pressed}
      defaultPressed={defaultPressed}
      onPressedChange={(next) => {
        setInner(next);
        onPressedChange?.(next);
      }}
      className={cn(
        baseClass,
        looseClass,
        iconOnly ? sizeClass[size].icon : sizeClass[size].box,
        iconOnly && "px-0",
        className,
      )}
      {...props}
    >
      {isPressed && pressedLabel !== undefined ? pressedLabel : children}
    </BaseToggle>
  );
}

// Items of a group sit inside its bar, so a bar is as tall as a button of its size. A small item
// stops at the 24 px a pointer target needs.
const pieceClass: Record<ControlSize, { box: string; icon: string }> = {
  sm: {
    box: "h-[max(24px,calc(var(--merino-control-h-sm)-6px))] px-(--merino-control-px-sm) text-ui-sm",
    icon: "size-[max(24px,calc(var(--merino-control-h-sm)-6px))]",
  },
  md: {
    box: "h-[calc(var(--merino-control-h-md)-6px)] px-(--merino-control-px-md) text-ui-base",
    icon: "size-[calc(var(--merino-control-h-md)-6px)]",
  },
  lg: {
    box: "h-[calc(var(--merino-control-h-lg)-6px)] px-(--merino-control-px-lg) text-ui-base",
    icon: "size-[calc(var(--merino-control-h-lg)-6px)]",
  },
};

const GroupContext = createContext<{ size: ControlSize }>({ size: "md" });

export interface ToggleGroupProps extends Omit<
  BaseToggleGroup.Props,
  "className" | "style" | "ref" | "onValueChange" | "value" | "defaultValue" | "aria-label"
> {
  /** Names the group for assistive technology, such as "Text style". */
  "aria-label": string;
  /** Lets several items stay on. Defaults to false: one item at a time. */
  multiple?: boolean;
  /** Controlled values of the pressed items. Pair with onValueChange. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  size?: ControlSize;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

/** Hairlines are separate elements, so a pressed item shrinks without moving them. */
function withDividers(children: ReactNode, vertical: boolean): ReactNode[] {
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
            data-slot="toggle-group-divider"
            aria-hidden="true"
            className={cn(
              "shrink-0 self-stretch bg-(--merino-control-edge)",
              vertical ? "h-px" : "w-px",
            )}
          />,
          child,
        ],
  );
}

/** Toggles that share one value: one on at a time, or several. Arrow keys move between them. */
export function ToggleGroup({
  size = "md",
  multiple = false,
  orientation = "horizontal",
  onValueChange,
  children,
  className,
  ref,
  ...props
}: ToggleGroupProps) {
  const vertical = orientation === "vertical";
  const [direction, directionRef] = useElementDirection(useDirection(), ref);
  return (
    <GroupContext value={{ size }}>
      <DirectionProvider direction={direction}>
        <BaseToggleGroup
          ref={directionRef}
          data-slot="toggle-group"
          data-size={size}
          multiple={multiple}
          orientation={orientation}
          onValueChange={onValueChange ? (next) => onValueChange(next) : undefined}
          className={cn(
            "inline-flex items-stretch rounded-button border border-(--merino-control-edge) bg-fill p-[2px]",
            vertical && "flex-col",
            className,
          )}
          {...props}
        >
          {withDividers(children, vertical)}
        </BaseToggleGroup>
      </DirectionProvider>
    </GroupContext>
  );
}

export interface ToggleGroupItemProps extends Omit<
  BaseToggle.Props,
  "className" | "style" | "ref" | "pressed" | "defaultPressed" | "onPressedChange" | "value"
> {
  /** Identifies the item in the group's value. */
  value: string;
  /** Square control for an icon; it then needs an aria-label. */
  iconOnly?: boolean;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLButtonElement>;
}

/** One toggle inside a ToggleGroup. Its frame and dividers stay still while it shrinks under a press. */
export function ToggleGroupItem({
  iconOnly = false,
  className,
  ref,
  ...props
}: ToggleGroupItemProps) {
  const { size } = useContext(GroupContext);
  return (
    <BaseToggle
      ref={ref}
      data-slot="toggle-group-item"
      data-size={size}
      className={cn(
        baseClass,
        "rounded-piece border border-(--merino-control-edge) bg-transparent text-fg-muted hover:text-fg data-disabled:hover:text-fg-disabled",
        "data-pressed:border-(--merino-control-edge) data-pressed:bg-piece data-pressed:text-fg data-pressed:shadow-ui-lift data-disabled:shadow-none",
        "focus-visible:z-10",
        iconOnly ? pieceClass[size].icon : pieceClass[size].box,
        iconOnly && "px-0",
        className,
      )}
      {...props}
    />
  );
}
