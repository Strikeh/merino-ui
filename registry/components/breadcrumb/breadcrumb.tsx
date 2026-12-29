"use client";

import { Fragment, type CSSProperties, type ReactNode, type Ref } from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn, useUiComponents } from "@merino-ui/core";
import * as Menu from "../dropdown-menu/dropdown-menu";

export interface BreadcrumbItem {
  label: ReactNode;
  /** Where the step links to. The last item is the current page and is never a link. */
  href?: string;
}

export interface BreadcrumbLabels {
  nav: string;
  /** The accessible name of the button that holds the folded steps. */
  more: (count: number) => string;
}

const defaultLabels: BreadcrumbLabels = {
  nav: "Breadcrumb",
  more: (count) => `Show ${count} more ${count === 1 ? "step" : "steps"}`,
};

export interface BreadcrumbProps extends Omit<
  useRender.ComponentProps<"nav">,
  "className" | "style" | "ref" | "children"
> {
  /** The trail from the top to the current page, which is the last item. */
  items: readonly BreadcrumbItem[];
  /**
   * The most steps shown at once, the menu button counted. A longer trail keeps the first step and
   * the last ones and folds the middle into a menu. At least 3. Defaults to 4.
   */
  maxItems?: number;
  /** Replaces the separator drawn between steps. It is decorative and hidden from assistive technology. */
  separator?: ReactNode;
  /** Replaces the visible and spoken words, for another language. */
  labels?: Partial<BreadcrumbLabels>;
  /** Where the menu of folded steps mounts. Pass an element inside a themed subtree to inherit its theme. */
  container?: Menu.DropdownMenuContentProps["container"];
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLElement>;
}

const stepClass =
  "inline-flex min-h-(--merino-control-h-sm) items-center rounded-button px-1 pointer-coarse:min-h-(--merino-hit-min)";

function Chevron() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="size-3.5 [[dir=rtl]_&:not([dir=rtl]_[dir=ltr]_*)]:-scale-x-100"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 4l4 4-4 4" />
    </svg>
  );
}

function Step({ item, current }: { item: BreadcrumbItem; current: boolean }) {
  const { Link } = useUiComponents();
  if (current) {
    return (
      <span
        data-slot="breadcrumb-page"
        aria-current="page"
        className={cn(stepClass, "font-(--merino-label-weight) text-fg")}
      >
        {item.label}
      </span>
    );
  }
  if (item.href === undefined) {
    return <span className={cn(stepClass, "text-fg-muted")}>{item.label}</span>;
  }
  return (
    <Link
      data-slot="breadcrumb-link"
      href={item.href}
      className={cn(
        stepClass,
        "text-fg-muted transition-colors duration-(--merino-dur-fast) ease-(--merino-ease-standard) hover:bg-surface-hover hover:text-fg",
      )}
    >
      {item.label}
    </Link>
  );
}

function FoldedSteps({
  items,
  label,
  container,
}: {
  items: readonly BreadcrumbItem[];
  label: string;
  container: BreadcrumbProps["container"];
}) {
  const { Link } = useUiComponents();
  return (
    <Menu.DropdownMenu>
      <Menu.DropdownMenuTrigger
        data-slot="breadcrumb-more"
        aria-label={label}
        className={cn(
          stepClass,
          "cursor-pointer text-fg-muted transition-colors duration-(--merino-dur-fast) ease-(--merino-ease-standard) hover:bg-surface-hover hover:text-fg data-popup-open:bg-surface-hover data-popup-open:text-fg",
        )}
      >
        <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="currentColor">
          <circle cx="3.5" cy="8" r="1.25" />
          <circle cx="8" cy="8" r="1.25" />
          <circle cx="12.5" cy="8" r="1.25" />
        </svg>
      </Menu.DropdownMenuTrigger>
      <Menu.DropdownMenuContent container={container}>
        {items.map((item, index) => (
          <Menu.DropdownMenuItem
            key={index}
            data-slot="breadcrumb-menu-item"
            render={item.href === undefined ? undefined : <Link href={item.href} />}
          >
            {item.label}
          </Menu.DropdownMenuItem>
        ))}
      </Menu.DropdownMenuContent>
    </Menu.DropdownMenu>
  );
}

/** A trail of the pages above this one, ending at the current page. A long trail folds its middle into a menu. */
export function Breadcrumb({
  items,
  maxItems = 4,
  separator,
  labels,
  container,
  className,
  style,
  render,
  ref,
  ...props
}: BreadcrumbProps) {
  const text = { ...defaultLabels, ...labels };
  const limit = Math.max(maxItems, 3);
  const folds = items.length > limit;
  // One slot goes to the first step and one to the menu button, so the rest keep the end of the trail.
  const tail = limit - 2;
  const folded = folds ? items.slice(1, items.length - tail) : [];

  const entries: ReactNode[] = [];
  items.forEach((item, index) => {
    if (folds && index >= 1 && index < items.length - tail) {
      if (index === 1) {
        entries.push(
          <FoldedSteps
            key="folded"
            items={folded}
            label={text.more(folded.length)}
            container={container}
          />,
        );
      }
      return;
    }
    entries.push(<Step key={index} item={item} current={index === items.length - 1} />);
  });

  const hooks = { "data-slot": "breadcrumb" } as Record<`data-${string}`, string>;

  return useRender({
    defaultTagName: "nav",
    render,
    ref,
    props: mergeProps<"nav">(
      {
        "aria-label": text.nav,
        ...hooks,
        style,
        className: cn("text-ui-base", className),
        children: (
          <ol className="m-0 flex list-none flex-wrap items-center gap-x-1 gap-y-0.5 p-0">
            {entries.map((entry, index) => (
              <Fragment key={index}>
                <li data-slot="breadcrumb-item" className="inline-flex items-center">
                  {entry}
                </li>
                {index < entries.length - 1 && (
                  <li
                    aria-hidden="true"
                    role="presentation"
                    data-slot="breadcrumb-separator"
                    className="inline-flex items-center text-fg-subtle select-none"
                  >
                    {separator ?? <Chevron />}
                  </li>
                )}
              </Fragment>
            ))}
          </ol>
        ),
      },
      props,
    ),
  });
}
