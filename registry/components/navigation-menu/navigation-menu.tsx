"use client";

import type { ComponentProps, CSSProperties, ReactNode, Ref } from "react";
import { DirectionProvider, useDirection } from "@base-ui/react/direction-provider";
import { NavigationMenu as BaseNav } from "@base-ui/react/navigation-menu";
import { cn, useElementDirection, useUiComponents, takeOpenerSurface } from "@merino-ui/core";

export interface NavigationMenuProps extends Omit<
  BaseNav.Root.Props,
  "className" | "style" | "ref" | "children" | "value" | "defaultValue" | "onValueChange"
> {
  /** The items: NavigationMenuItem (a button that opens a panel) and NavigationMenuLink. */
  children?: ReactNode;
  /** Controlled open item, matched against the value of a NavigationMenuItem. Use null for none. */
  value?: string | null;
  /** The item open at the start when uncontrolled. */
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  /** Where the panels mount. Pass an element inside a themed subtree to inherit its theme. */
  container?: ComponentProps<typeof BaseNav.Portal>["container"];
  className?: string;
  style?: CSSProperties;
  /** The root nav element. */
  ref?: Ref<HTMLElement>;
}

/**
 * A row of links and buttons that open panels of links with a description each. Give it an
 * aria-label that names the navigation, such as "Main".
 */
export function NavigationMenu({
  children,
  value,
  defaultValue,
  onValueChange,
  container,
  className,
  ref,
  ...props
}: NavigationMenuProps) {
  const [direction, directionRef] = useElementDirection(useDirection());
  return (
    <BaseNav.Root
      ref={ref}
      data-slot="navigation-menu"
      value={value}
      defaultValue={defaultValue}
      onValueChange={onValueChange ? (next) => onValueChange(next ?? null) : undefined}
      className={cn("relative inline-flex", className)}
      {...props}
    >
      <DirectionProvider direction={direction}>
        <BaseNav.List
          ref={directionRef}
          data-slot="navigation-menu-list"
          className="m-0 flex list-none flex-wrap items-center gap-1 p-0"
        >
          {children}
        </BaseNav.List>
      </DirectionProvider>
      <BaseNav.Portal container={container}>
        <BaseNav.Positioner
          ref={takeOpenerSurface}
          data-slot="navigation-menu-positioner"
          sideOffset={8}
          collisionPadding={8}
          className="z-50 h-(--positioner-height) w-(--positioner-width) max-w-(--available-width) outline-none"
        >
          <BaseNav.Popup
            data-slot="navigation-menu-popup"
            className={cn(
              "relative h-(--popup-height) w-(--popup-width) origin-(--transform-origin) rounded-menu border border-(--merino-overlay-border) bg-surface-overlay text-ui-base text-fg shadow-(--merino-dialog-shadow) outline-none",
              "[transition:opacity_var(--merino-enter-fade)_var(--merino-ease-enter),scale_var(--merino-spring-enter),width_var(--merino-dur-base)_var(--merino-ease-standard),height_var(--merino-dur-base)_var(--merino-ease-standard)]",
              "data-starting-style:scale-(--merino-enter-scale) data-starting-style:opacity-0",
              "data-ending-style:scale-(--merino-exit-scale) data-ending-style:opacity-0",
              "data-ending-style:[transition:opacity_var(--merino-exit-fade)_var(--merino-ease-exit),scale_var(--merino-exit-fade)_var(--merino-ease-exit)]",
            )}
          >
            <BaseNav.Viewport
              data-slot="navigation-menu-viewport"
              className="relative h-full w-full overflow-hidden"
            />
          </BaseNav.Popup>
        </BaseNav.Positioner>
      </BaseNav.Portal>
    </BaseNav.Root>
  );
}

export interface NavigationMenuItemProps extends Omit<
  BaseNav.Item.Props,
  "className" | "style" | "ref" | "value"
> {
  /** Names the item so the menu can be controlled. Required for an item that opens a panel. */
  value?: string;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLLIElement>;
}

/** One entry of the row. Put a NavigationMenuTrigger and a NavigationMenuContent in it, or a NavigationMenuLink. */
export function NavigationMenuItem({ className, ref, ...props }: NavigationMenuItemProps) {
  return (
    <BaseNav.Item
      ref={ref}
      data-slot="navigation-menu-item"
      className={cn("relative", className)}
      {...props}
    />
  );
}

const barClass = cn(
  "inline-flex min-h-(--merino-control-h-md) cursor-pointer items-center justify-center gap-1.5 rounded-button px-3 text-(length:--merino-label-size) font-(--merino-label-weight) whitespace-nowrap text-fg-muted select-none",
  "transition-colors duration-(--merino-dur-fast) ease-(--merino-ease-standard)",
  "hover:bg-surface-hover hover:text-fg data-popup-open:bg-surface-hover data-popup-open:text-fg",
  "pointer-coarse:min-h-(--merino-hit-min)",
);

export interface NavigationMenuTriggerProps extends Omit<
  BaseNav.Trigger.Props,
  "className" | "style" | "ref"
> {
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLButtonElement>;
}

/** The button that opens an item's panel. Its text names the panel. */
export function NavigationMenuTrigger({
  className,
  children,
  ref,
  ...props
}: NavigationMenuTriggerProps) {
  return (
    <BaseNav.Trigger
      ref={ref}
      data-slot="navigation-menu-trigger"
      className={cn(barClass, className)}
      {...props}
    >
      {children}
      <BaseNav.Icon data-slot="navigation-menu-icon" className="inline-flex text-fg-subtle">
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className="size-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m4 6 4 4 4-4" />
        </svg>
      </BaseNav.Icon>
    </BaseNav.Trigger>
  );
}

export interface NavigationMenuContentProps extends Omit<
  BaseNav.Content.Props,
  "className" | "style" | "ref"
> {
  /** Lays the links out in one or two columns on a wide screen. Defaults to 1. */
  columns?: 1 | 2;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

/** The panel of an item: put NavigationMenuPanelLink parts in it. */
export function NavigationMenuContent({
  columns = 1,
  className,
  ref,
  ...props
}: NavigationMenuContentProps) {
  const [direction, directionRef] = useElementDirection(useDirection(), ref);
  return (
    // The panel opens elsewhere on the page, where the direction can differ from the row's.
    <DirectionProvider direction={direction}>
      <BaseNav.Content
        ref={directionRef}
        data-slot="navigation-menu-content"
        data-columns={columns}
        className={cn(
          "grid w-[min(22rem,calc(100vw-2rem))] gap-1 p-2",
          columns === 2 && "min-[40rem]:w-[min(36rem,calc(100vw-2rem))] min-[40rem]:grid-cols-2",
          "transition-opacity duration-(--merino-enter-fade) ease-(--merino-ease-enter)",
          "data-starting-style:opacity-0 data-ending-style:opacity-0",
          className,
        )}
        {...props}
      />
    </DirectionProvider>
  );
}

interface LinkBase {
  /** Where the link goes, through the UiProvider link component. */
  href: string;
  /** Marks the link of the current page with aria-current="page". */
  active?: boolean;
}

export interface NavigationMenuLinkProps
  extends
    LinkBase,
    Omit<BaseNav.Link.Props, "className" | "style" | "ref" | "href" | "active" | "render"> {
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLAnchorElement>;
}

/** A link placed directly in the row, next to the buttons that open panels. */
export function NavigationMenuLink({
  href,
  active,
  className,
  ref,
  ...props
}: NavigationMenuLinkProps) {
  const { Link } = useUiComponents();
  return (
    <BaseNav.Link
      ref={ref}
      data-slot="navigation-menu-link"
      active={active}
      render={<Link href={href} />}
      className={cn(barClass, active && "text-fg", className)}
      {...props}
    />
  );
}

export interface NavigationMenuPanelLinkProps
  extends
    LinkBase,
    Omit<
      BaseNav.Link.Props,
      "className" | "style" | "ref" | "href" | "active" | "render" | "title" | "children"
    > {
  /** The name of the destination. */
  title: ReactNode;
  /** One short sentence about what is there. */
  description?: ReactNode;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLAnchorElement>;
}

/** A link inside a panel: a title and a one-line description. */
export function NavigationMenuPanelLink({
  href,
  active,
  title,
  description,
  className,
  ref,
  ...props
}: NavigationMenuPanelLinkProps) {
  const { Link } = useUiComponents();
  return (
    <BaseNav.Link
      ref={ref}
      data-slot="navigation-menu-panel-link"
      active={active}
      render={<Link href={href} />}
      className={cn(
        "grid gap-0.5 rounded-menu-item p-2.5 text-start no-underline outline-none",
        "transition-colors duration-(--merino-dur-fast) ease-(--merino-ease-standard)",
        "hover:bg-(--merino-menu-item-hover) focus-visible:bg-fill pointer-coarse:min-h-(--merino-hit-min)",
        active &&
          "forced-colors:outline-2 forced-colors:outline-solid forced-colors:-outline-offset-4 forced-colors:outline-[Highlight] bg-accent-subtle",
        className,
      )}
      {...props}
    >
      <span
        data-slot="navigation-menu-panel-link-title"
        className="font-display text-fg [font-weight:var(--merino-label-weight)]"
      >
        {title}
      </span>
      {description ? (
        <span
          data-slot="navigation-menu-panel-link-description"
          className="text-ui-sm leading-ui-body text-fg-muted"
        >
          {description}
        </span>
      ) : null}
    </BaseNav.Link>
  );
}
