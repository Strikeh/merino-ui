"use client";

import {
  Children,
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type Ref,
} from "react";
import { DirectionProvider, useDirection } from "@base-ui/react/direction-provider";
import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import {
  cn,
  scrollToFocusedItem,
  useControllableState,
  useElementDirection,
  useIsomorphicLayoutEffect,
  type ControlSize,
} from "@merino-ui/core";
import * as Menu from "../dropdown-menu/dropdown-menu";

export type TabsVariant = "line" | "pill";

interface TabEntry {
  value: string;
  label: ReactNode;
  disabled: boolean;
}

interface TabsContextValue {
  variant: TabsVariant;
  size: ControlSize;
  orientation: "horizontal" | "vertical";
  selected: string | undefined;
  select: (value: string) => void;
  /** Tabs that do not fit, kept out of the list and offered in the More menu. */
  overflowed: ReadonlySet<string>;
  setOverflowed: (next: ReadonlySet<string>) => void;
  /** One tab is left beside the More button, and its label gives way when the two do not fit. */
  alone: boolean;
  /** Registration order is the order of the menu. */
  entries: readonly TabEntry[];
  register: (entry: TabEntry) => void;
  unregister: (value: string) => void;
  /** Widths are read only in effects, so they live in a ref; touch makes the list fit again after one changes. */
  widths: React.RefObject<Map<string, number>>;
  revision: number;
  touch: () => void;
}

const noOverflow: ReadonlySet<string> = new Set();

const TabsContext = createContext<TabsContextValue>({
  variant: "line",
  size: "md",
  orientation: "horizontal",
  selected: undefined,
  select: () => {},
  overflowed: noOverflow,
  setOverflowed: () => {},
  alone: false,
  entries: [],
  register: () => {},
  unregister: () => {},
  widths: { current: new Map() },
  revision: 0,
  touch: () => {},
});

export interface TabsProps extends Omit<
  BaseTabs.Root.Props,
  "className" | "style" | "ref" | "onValueChange"
> {
  /** Visual weight of the list: an underline or a filled pill. Defaults to line. */
  variant?: TabsVariant;
  /** Height of every tab. Defaults to md. */
  size?: ControlSize;
  /** Controlled selected tab. Pair with onValueChange. */
  value?: string;
  /** Initially selected tab when uncontrolled. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

/** State holder and wrapper: compose it with TabsList, TabsTab and TabsPanel. */
export function Tabs({
  variant = "line",
  size = "md",
  orientation = "horizontal",
  value,
  defaultValue,
  onValueChange,
  className,
  ref,
  ...props
}: TabsProps) {
  const [selected, setSelected] = useControllableState<string | undefined>({
    value,
    defaultValue,
    onChange: onValueChange ? (next) => next !== undefined && onValueChange(next) : undefined,
  });
  const [overflowed, setOverflowedState] = useState<ReadonlySet<string>>(noOverflow);
  const [revision, setRevision] = useState(0);
  const [entries, setEntries] = useState<readonly TabEntry[]>([]);
  const widths = useRef(new Map<string, number>());
  const register = useCallback((entry: TabEntry) => {
    setEntries((previous) => {
      const at = previous.findIndex((e) => e.value === entry.value);
      const known = previous[at];
      if (known && known.disabled === entry.disabled && Object.is(known.label, entry.label))
        return previous;
      return at < 0 ? [...previous, entry] : previous.map((e, i) => (i === at ? entry : e));
    });
  }, []);
  const unregister = useCallback((value: string) => {
    widths.current.delete(value);
    setEntries((previous) => previous.filter((e) => e.value !== value));
  }, []);
  const setOverflowed = useCallback((next: ReadonlySet<string>) => {
    setOverflowedState((previous) =>
      previous.size === next.size && [...next].every((v) => previous.has(v)) ? previous : next,
    );
  }, []);
  const touch = useCallback(() => setRevision((n) => n + 1), []);
  // With no value or defaultValue the first enabled tab is selected, as the Base UI root does when uncontrolled.
  const firstEnabled = entries.find((entry) => !entry.disabled)?.value;
  const current = selected ?? firstEnabled;
  return (
    <TabsContext
      value={{
        variant,
        size,
        orientation,
        selected: current,
        select: setSelected,
        overflowed,
        setOverflowed,
        alone: overflowed.size > 0 && overflowed.size === entries.length - 1,
        entries,
        register,
        unregister,
        widths,
        revision,
        touch,
      }}
    >
      <BaseTabs.Root
        ref={ref}
        data-slot="tabs"
        data-variant={variant}
        data-size={size}
        orientation={orientation}
        value={current ?? null}
        onValueChange={(next) => setSelected(String(next))}
        className={cn(
          "flex gap-(--merino-gap-stack)",
          orientation === "vertical" ? "flex-row" : "flex-col",
          className,
        )}
        {...props}
      />
    </TabsContext>
  );
}

export interface TabsListProps extends Omit<
  BaseTabs.List.Props,
  "className" | "style" | "ref" | "children"
> {
  children?: React.ReactNode;
  /**
   * Moves the tabs that do not fit into a More menu that shows their count. The selected tab always
   * stays in the list; without room for its whole label beside the More button, its text ends in an
   * ellipsis. Horizontal lists only. Defaults to false.
   */
  more?: boolean;
  /** Text of the More button, for another language. Defaults to "More". */
  moreLabel?: string;
  /** Where the More menu mounts. Pass an element inside a themed subtree to inherit its theme. */
  container?: Menu.DropdownMenuContentProps["container"];
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

const px = (value: string) => parseFloat(value) || 0;

/**
 * The width an item asks for in its flex row, even while it is shortened. The fit needs this one: with
 * the shortened width every tab would seem to fit, and the list would fold and unfold without end.
 */
const naturalWidth = (item: HTMLElement) => {
  const { flexShrink } = item.style;
  item.style.flexShrink = "0";
  const width = item.offsetWidth;
  item.style.flexShrink = flexShrink;
  return width;
};

const chromeWidth = (bar: HTMLElement) => {
  const style = getComputedStyle(bar);
  return (
    px(style.paddingLeft) +
    px(style.paddingRight) +
    px(style.borderLeftWidth) +
    px(style.borderRightWidth)
  );
};

/** Holds the tabs and the sliding indicator. Give it an aria-label when no heading names it. */
export function TabsList({
  className,
  children,
  more = false,
  moreLabel = "More",
  container,
  onFocus,
  ref,
  ...props
}: TabsListProps) {
  const {
    variant,
    size,
    orientation,
    selected,
    select,
    overflowed,
    setOverflowed,
    alone,
    entries,
    widths,
    revision,
    touch,
  } = useContext(TabsContext);
  const enabled = more && orientation === "horizontal";
  const listRef = useRef<HTMLDivElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  const moreWidth = useRef(0);
  const [width, setWidth] = useState(0);
  const setRefs = useCallback(
    (node: HTMLDivElement | null) => {
      listRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );
  const [direction, directionRef] = useElementDirection(useDirection(), setRefs);

  // In a hidden page or panel the indicator is measured at the start of the list. Shown again it stands at
  // its tab, without a slide: its new place is drawn first, two frames on, and then it may move.
  useIsomorphicLayoutEffect(() => {
    const list = listRef.current;
    if (!list || typeof ResizeObserver === "undefined") return;
    let settling = 0;
    const letMove = () => delete list.dataset.unlaid;
    const oncePainted = () => (settling = requestAnimationFrame(letMove));
    const shown = new ResizeObserver(() => {
      cancelAnimationFrame(settling);
      if (list.offsetWidth === 0) list.dataset.unlaid = "";
      else if (list.dataset.unlaid !== undefined) settling = requestAnimationFrame(oncePainted);
    });
    shown.observe(list);
    return () => {
      cancelAnimationFrame(settling);
      shown.disconnect();
    };
  }, []);

  // The bar follows its tabs in width, so the room to fit them into is the parent's.
  useIsomorphicLayoutEffect(() => {
    const parent = barRef.current?.parentElement;
    if (!enabled || !parent) return;
    const read = () => setWidth(parent.clientWidth);
    read();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(read);
    observer.observe(parent);
    return () => observer.disconnect();
  }, [enabled]);

  useIsomorphicLayoutEffect(() => {
    const list = listRef.current;
    const bar = barRef.current;
    if (!enabled || !list || !bar) {
      setOverflowed(noOverflow);
      return;
    }
    const gap = px(getComputedStyle(list).columnGap);
    const order = entries.map((e) => ({ value: e.value, width: widths.current.get(e.value) ?? 0 }));
    const room = width - chromeWidth(bar);
    const need = order.reduce((sum, e, i) => sum + e.width + (i > 0 ? gap : 0), 0);
    if (need <= room) {
      setOverflowed(noOverflow);
      return;
    }
    // The selected tab keeps its place, then tabs are kept in order while they fit beside the More button.
    let left = room - (moreWidth.current || 88) - gap;
    const keep = new Set<string>();
    const pinned = order.find((e) => e.value === selected);
    if (pinned) {
      keep.add(pinned.value);
      left -= pinned.width + gap;
    }
    for (const entry of order) {
      if (keep.has(entry.value)) continue;
      if (entry.width + gap > left) break;
      keep.add(entry.value);
      left -= entry.width + gap;
    }
    setOverflowed(new Set(order.map((e) => e.value).filter((v) => !keep.has(v))));
  }, [enabled, width, revision, selected, entries, widths, setOverflowed]);

  const hidden = enabled ? entries.filter((entry) => overflowed.has(entry.value)) : [];

  const chrome = cn(
    "relative z-0 flex shrink-0 items-center",
    variant === "line" && "gap-(--merino-gap-inline) border-b border-(--merino-control-edge)",
    variant === "pill" &&
      "gap-0.5 self-start rounded-control border border-(--merino-control-edge) bg-fill p-0.5",
  );

  const list = (
    <DirectionProvider direction={direction}>
      <BaseTabs.List
        ref={directionRef}
        data-slot="tabs-list"
        data-variant={variant}
        onFocus={(event) => {
          onFocus?.(event);
          scrollToFocusedItem(event);
        }}
        className={cn(
          enabled
            ? cn(
                "relative z-0 flex items-center",
                // The tab shortens to its touch width before the More button starts to. The factor leaves the
                // button less than a layout unit of the shortage; a smaller one would cut its word short.
                alone ? "min-w-(--merino-hit-min) shrink-[99999]" : "min-w-0",
                variant === "line" ? "gap-(--merino-gap-inline)" : "gap-0.5",
              )
            : cn(
                chrome,
                // In a scroll container the list would otherwise take the container's width, and its
                // frame would end before its last tabs. The line also spans a container with room, hence
                // a minimum. A list that a caller's class makes scroll itself has to stay narrower than
                // its tabs, so it gets neither.
                !/\boverflow-/.test(className ?? "") &&
                  (variant === "pill" ? "w-fit" : orientation === "horizontal" && "min-w-fit"),
                "data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
                "data-[orientation=vertical]:border-s data-[orientation=vertical]:border-b-0",
              ),
          className,
        )}
        {...props}
      >
        {children}
        <BaseTabs.Indicator
          data-slot="tabs-indicator"
          data-variant={variant}
          className={cn(
            "pointer-events-none absolute z-[-1] in-data-unlaid:[transition:none]!",
            variant === "line" &&
              "rounded-full bg-track-on forced-colors:bg-[Highlight] data-[orientation=horizontal]:bottom-0 data-[orientation=horizontal]:left-[calc(var(--active-tab-left)+var(--active-tab-width)/2-9px)] data-[orientation=horizontal]:h-0.5 data-[orientation=horizontal]:w-[18px] data-[orientation=horizontal]:[transition:left_var(--merino-spring-layout)] data-[orientation=vertical]:start-0 data-[orientation=vertical]:top-[calc(var(--active-tab-top)+var(--active-tab-height)/2-9px)] data-[orientation=vertical]:h-[18px] data-[orientation=vertical]:w-0.5 data-[orientation=vertical]:[transition:top_var(--merino-spring-layout)]",
            variant === "pill" &&
              "top-(--active-tab-top) left-(--active-tab-left) h-(--active-tab-height) w-(--active-tab-width) rounded-piece border border-(--merino-control-edge) bg-piece shadow-ui-lift [transition:left_var(--merino-spring-layout),top_var(--merino-spring-layout),width_var(--merino-spring-layout),height_var(--merino-spring-layout)]",
          )}
        />
      </BaseTabs.List>
    </DirectionProvider>
  );
  if (!enabled) return list;

  // A tablist may hold only tabs, so the More button sits beside it in a bar that carries the list's look.
  return (
    <div
      ref={barRef}
      data-slot="tabs-bar"
      data-variant={variant}
      className={cn(chrome, "max-w-full", variant === "line" && "w-full")}
    >
      {list}
      {hidden.length > 0 && (
        <Menu.DropdownMenu>
          <Menu.DropdownMenuTrigger
            data-slot="tabs-more"
            data-size={size}
            data-variant={variant}
            ref={(node: HTMLButtonElement | null) => {
              if (!node) return;
              // The tabs were fitted beside the width it had before, or beside a guess. A wider button
              // only ever folds more tabs, so fitting again settles.
              const asked = naturalWidth(node);
              if (moreWidth.current === asked) return;
              moreWidth.current = asked;
              touch();
            }}
            className={cn(
              tabClass(variant, size),
              alone ? "min-w-0" : "shrink-0",
              "data-popup-open:text-fg",
            )}
          >
            <span data-slot="tabs-more-label" className="min-w-0 truncate">
              {moreLabel}
            </span>{" "}
            <span
              data-slot="tabs-more-count"
              className={cn(
                "rounded-round px-1.5 text-ui-xs tabular-nums",
                variant === "pill" ? "bg-fill-hover" : "bg-fill",
              )}
            >
              {hidden.length}
            </span>
          </Menu.DropdownMenuTrigger>
          <Menu.DropdownMenuContent align="end" container={container}>
            {hidden.map((entry) => (
              <Menu.DropdownMenuItem
                key={entry.value}
                data-slot="tabs-more-item"
                disabled={entry.disabled}
                onClick={() => select(entry.value)}
              >
                {entry.label}
              </Menu.DropdownMenuItem>
            ))}
          </Menu.DropdownMenuContent>
        </Menu.DropdownMenu>
      )}
    </div>
  );
}

export interface TabsTabProps extends Omit<
  BaseTabs.Tab.Props,
  "className" | "style" | "ref" | "value"
> {
  /** Identifies the tab and the panel it controls. Required. */
  value: string;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLElement>;
}

const sizeClass: Record<ControlSize, string> = {
  sm: "h-(--merino-control-h-sm) px-(--merino-control-px-sm)",
  md: "h-(--merino-control-h-md) px-(--merino-control-px-md)",
  lg: "h-(--merino-control-h-lg) px-(--merino-control-px-lg)",
};

function tabClass(variant: TabsVariant, size: ControlSize) {
  return cn(
    "relative inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap text-(length:--merino-label-size) font-(--merino-label-weight) text-fg-muted select-none",
    "transition-colors duration-(--merino-dur-fast) ease-(--merino-ease-standard)",
    "hover:text-fg data-active:text-fg",
    "data-disabled:cursor-not-allowed data-disabled:text-fg-disabled data-disabled:hover:text-fg-disabled",
    // Forced colours paint every tab's edge alike; the chosen one keeps a heavier one.
    "forced-colors:data-active:after:border-2 forced-colors:data-active:after:border-[Highlight]",
    "rounded-(--merino-radius-control) pointer-coarse:min-h-(--merino-hit-min)",
    "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:border after:border-(--merino-control-edge) after:content-['']",
    variant === "pill" && "rounded-piece",
    sizeClass[size],
  );
}

/**
 * Room for the 4 px focus ring beside a scrolled-to tab. At the list's two ends it is only the list's
 * own padding and border, and across the list there is none: more would nudge the page each time a
 * tab of a list stuck to the page's edge takes focus.
 */
const scrollRoom: Record<TabsContextValue["orientation"], Record<TabsVariant, string>> = {
  horizontal: {
    line: "scroll-mx-1 first:scroll-ms-0 last-of-type:scroll-me-0",
    pill: "scroll-mx-1 first:scroll-ms-[3px] last-of-type:scroll-me-[3px]",
  },
  vertical: {
    line: "scroll-my-1 first:scroll-mt-0 last-of-type:scroll-mb-0",
    pill: "scroll-my-1 first:scroll-mt-[3px] last-of-type:scroll-mb-[3px]",
  },
};

/** Text directly in a flex tab cannot end in an ellipsis, so each run of it gets a box that can. */
function withEllipsis(children: ReactNode) {
  const parts: ReactNode[] = [];
  let text = "";
  const endText = () => {
    // An all-space run draws nothing in a flex tab, but its box would add a gap.
    if (text.trim())
      parts.push(
        <span key={`text-${parts.length}`} data-slot="tabs-tab-text" className="min-w-0 truncate">
          {text}
        </span>,
      );
    text = "";
  };
  for (const child of Children.toArray(children)) {
    if (typeof child === "string" || typeof child === "number") text += child;
    else {
      endText();
      parts.push(child);
    }
  }
  endText();
  return parts;
}

export function TabsTab({ className, ref, children, ...props }: TabsTabProps) {
  const { variant, size, orientation, overflowed, alone, register, unregister, widths, touch } =
    useContext(TabsContext);
  const element = useRef<HTMLElement | null>(null);
  const { value, disabled = false } = props;
  const hidden = overflowed.has(value);
  // Measured again when it changes: a new label does not resize a shortened tab, so its observer is silent.
  const shortenedLabel = alone ? children : undefined;

  // Runs only when this tab's own props change: two lists holding the same value with element labels
  // would otherwise overwrite each other's label on every render, without end.
  useIsomorphicLayoutEffect(() => {
    register({ value, label: children, disabled: Boolean(disabled) });
  }, [value, children, disabled, register]);
  useIsomorphicLayoutEffect(() => () => unregister(value), [value, unregister]);
  useIsomorphicLayoutEffect(() => {
    const node = element.current;
    if (!node || hidden) return;
    const measure = () => {
      const width = alone ? naturalWidth(node) : node.offsetWidth;
      if (widths.current.get(value) !== width) {
        widths.current.set(value, width);
        touch();
      }
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [value, hidden, alone, shortenedLabel, widths, touch]);

  if (hidden) return null;
  return (
    <BaseTabs.Tab
      ref={(node: HTMLElement | null) => {
        element.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      }}
      data-slot="tabs-tab"
      data-variant={variant}
      data-size={size}
      className={cn(
        tabClass(variant, size),
        scrollRoom[orientation][variant],
        alone && "min-w-0 justify-start overflow-hidden",
        className,
      )}
      {...props}
    >
      {alone ? withEllipsis(children) : children}
    </BaseTabs.Tab>
  );
}

export interface TabsPanelProps extends Omit<
  BaseTabs.Panel.Props,
  "className" | "style" | "ref" | "value"
> {
  /** The tab this panel belongs to. Required. */
  value: string;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

export function TabsPanel({ className, ref, ...props }: TabsPanelProps) {
  return (
    <BaseTabs.Panel
      ref={ref}
      data-slot="tabs-panel"
      className={cn("text-ui-base leading-ui-body text-fg", className)}
      {...props}
    />
  );
}
