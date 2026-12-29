"use client";

import { useRef, useState, type CSSProperties, type ReactNode, type Ref } from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn, useControllableState, useIsomorphicLayoutEffect } from "@merino-ui/core";

export interface OnThisPageItem {
  /** The id of the heading this entry jumps to. */
  id: string;
  label: ReactNode;
  /** 2 indents a sub-heading under its parent. Defaults to 1. */
  level?: 1 | 2;
}

export interface OnThisPageProps extends Omit<
  useRender.ComponentProps<"nav">,
  "className" | "style" | "ref" | "children"
> {
  /** The headings of the page, in page order. Each needs a matching id on the page. */
  items: readonly OnThisPageItem[];
  /** Controlled id of the section in view. Pair with onValueChange. */
  value?: string;
  /** Initial section when uncontrolled, before the page has been measured. */
  defaultValue?: string;
  /** Called with the id of the section that comes into view as the page scrolls. */
  onValueChange?: (id: string) => void;
  /** Pixels from the top of the window a heading must pass before its section counts as in view. Defaults to 96. */
  offset?: number;
  /** The visible heading above the list. Pass null to show none. Defaults to "On this page". */
  heading?: ReactNode;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLElement>;
}

/**
 * Which section is in view: the last heading whose top has passed the offset, the first when none
 * has, and the last when the page is scrolled to its end, since a short last section never reaches the line.
 */
export function getActiveIndex(tops: readonly number[], offset: number, atEnd: boolean): number {
  if (tops.length === 0) return -1;
  if (atEnd) return tops.length - 1;
  let active = 0;
  tops.forEach((top, index) => {
    if (top <= offset) active = index;
  });
  return active;
}

/** A list of the page's headings that marks the section in view and glides a bar to it as the page scrolls. */
export function OnThisPage({
  items,
  value,
  defaultValue,
  onValueChange,
  offset = 96,
  heading = "On this page",
  className,
  style,
  render,
  ref,
  ...props
}: OnThisPageProps) {
  const [active, setActive] = useControllableState<string | undefined>({
    value,
    defaultValue: defaultValue ?? items[0]?.id,
    onChange: onValueChange ? (next) => next !== undefined && onValueChange(next) : undefined,
  });
  const list = useRef<HTMLUListElement>(null);
  const [bar, setBar] = useState<{ top: number; height: number } | null>(null);
  const [ready, setReady] = useState(false);
  const idsKey = items.map((item) => item.id).join("\n");

  useIsomorphicLayoutEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const found = idsKey
        .split("\n")
        .map((id) => ({ id, el: document.getElementById(id) }))
        .filter((entry): entry is { id: string; el: HTMLElement } => entry.el !== null);
      if (found.length === 0) return;
      const atEnd =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      const index = getActiveIndex(
        found.map((entry) => entry.el.getBoundingClientRect().top),
        offset,
        atEnd,
      );
      const next = found[index]?.id;
      if (next !== undefined) setActive(next);
    };
    const schedule = () => {
      if (frame === 0) frame = window.requestAnimationFrame(measure);
    };
    measure();
    // Capture, because a scroll inside a container does not bubble to the window.
    document.addEventListener("scroll", schedule, { capture: true, passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      document.removeEventListener("scroll", schedule, { capture: true });
      window.removeEventListener("resize", schedule);
      window.cancelAnimationFrame(frame);
    };
  }, [idsKey, offset, setActive]);

  // The bar is placed before it may move, so only a change of section glides, never the first paint.
  useIsomorphicLayoutEffect(() => {
    const link = list.current?.querySelector<HTMLElement>('[aria-current="location"]');
    setBar(link ? { top: link.offsetTop, height: link.offsetHeight } : null);
    const frame = window.requestAnimationFrame(() => setReady(true));
    return () => window.cancelAnimationFrame(frame);
  }, [active, idsKey]);

  const hooks = { "data-slot": "on-this-page" } as Record<`data-${string}`, string>;

  return useRender({
    defaultTagName: "nav",
    render,
    ref,
    props: mergeProps<"nav">(
      {
        "aria-label": "On this page",
        ...hooks,
        style,
        className: cn("text-ui-sm", className),
        children: (
          <>
            {heading !== null && (
              <p
                data-slot="on-this-page-title"
                className="mb-2 text-ui-xs font-(--merino-label-weight) tracking-wide text-fg-muted uppercase"
              >
                {heading}
              </p>
            )}
            <div className="relative border-s border-border-subtle">
              <span
                aria-hidden="true"
                data-slot="on-this-page-bar"
                data-ready={ready ? "true" : undefined}
                style={{ transform: `translateY(${bar?.top ?? 0}px)`, height: bar?.height ?? 0 }}
                className={cn(
                  "pointer-events-none absolute start-[-1px] top-0 w-0.5 bg-fg",
                  "data-[ready=true]:[transition:transform_var(--merino-dur-base)_var(--merino-ease-standard),height_var(--merino-dur-base)_var(--merino-ease-standard),opacity_var(--merino-dur-fast)_var(--merino-ease-standard)]",
                  bar ? "opacity-100" : "opacity-0",
                )}
              />
              <ul ref={list} className="relative m-0 list-none p-0">
                {items.map((item) => (
                  <li key={item.id}>
                    <a
                      data-slot="on-this-page-link"
                      data-level={item.level ?? 1}
                      href={`#${item.id}`}
                      aria-current={active === item.id ? "location" : undefined}
                      className={cn(
                        "block min-h-6 py-1 pe-2 text-fg-muted transition-colors duration-(--merino-dur-fast) ease-(--merino-ease-standard) hover:text-fg aria-[current=location]:text-fg",
                        "pointer-coarse:flex pointer-coarse:min-h-(--merino-hit-min) pointer-coarse:items-center",
                        item.level === 2 ? "ps-6" : "ps-3",
                      )}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </>
        ),
      },
      props,
    ),
  });
}
