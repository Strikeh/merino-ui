"use client";

import type { CSSProperties, ReactNode, Ref } from "react";
import { Button as BaseButton } from "@base-ui/react/button";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn, useControllableState, useUiComponents, type ControlSize } from "@merino-ui/core";
import { Select, type SelectProps } from "../select/select";

export type PaginationVariant = "ghost" | "outline";
export type PageRangeItem = number | "start-ellipsis" | "end-ellipsis";

export interface PageRangeOptions {
  /** The current page, 1-based. */
  page: number;
  pageCount: number;
  /** Pages shown on each side of the current one. Defaults to 1. */
  siblingCount?: number;
  /** Pages always shown at the start and at the end. Defaults to 1. */
  boundaryCount?: number;
}

/**
 * The page numbers to show, with an ellipsis marker where pages are skipped. The list always has
 * the same length for a given pageCount, so the control does not change width while paging.
 */
export function getPageRange({
  page,
  pageCount,
  siblingCount = 1,
  boundaryCount = 1,
}: PageRangeOptions): PageRangeItem[] {
  if (pageCount < 1) return [];
  const range = (from: number, to: number): number[] =>
    Array.from({ length: Math.max(to - from + 1, 0) }, (_, i) => from + i);

  // Two ellipsis slots plus the current page, the siblings and both boundaries.
  const slots = boundaryCount * 2 + siblingCount * 2 + 3;
  if (pageCount <= slots) return range(1, pageCount);

  const current = Math.min(Math.max(page, 1), pageCount);
  const start = range(1, boundaryCount);
  const end = range(pageCount - boundaryCount + 1, pageCount);
  const firstOfEnd = end[0] ?? pageCount;

  const siblingsStart = Math.max(
    Math.min(current - siblingCount, pageCount - boundaryCount - siblingCount * 2 - 1),
    boundaryCount + 2,
  );
  const siblingsEnd = Math.min(
    Math.max(current + siblingCount, boundaryCount + siblingCount * 2 + 2),
    firstOfEnd - 2,
  );

  const startFiller: PageRangeItem[] =
    siblingsStart > boundaryCount + 2
      ? ["start-ellipsis"]
      : boundaryCount + 1 < firstOfEnd
        ? [boundaryCount + 1]
        : [];
  const endFiller: PageRangeItem[] =
    siblingsEnd < firstOfEnd - 2
      ? ["end-ellipsis"]
      : firstOfEnd - 1 > boundaryCount
        ? [firstOfEnd - 1]
        : [];

  return [...start, ...startFiller, ...range(siblingsStart, siblingsEnd), ...endFiller, ...end];
}

export interface PaginationLabels {
  nav: string;
  previous: string;
  next: string;
  page: (page: number) => string;
  /** Label of the page size select. */
  pageSize: string;
}

const defaultLabels: PaginationLabels = {
  nav: "Pagination",
  previous: "Previous page",
  next: "Next page",
  page: (page) => `Page ${page}`,
  pageSize: "Rows per page",
};

export interface PaginationProps extends Omit<
  useRender.ComponentProps<"nav">,
  "className" | "style" | "ref" | "children"
> {
  /** Controlled current page, 1-based. Pair with onPageChange. */
  page?: number;
  /** Initial page when uncontrolled. Defaults to 1. */
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  pageCount: number;
  /** Pages shown on each side of the current one. Defaults to 1. */
  siblingCount?: number;
  /** Pages always shown at the start and the end. Defaults to 1. */
  boundaryCount?: number;
  /** Renders each page as a link to this address, through the UiProvider link component. */
  getHref?: (page: number) => string;
  variant?: PaginationVariant;
  size?: ControlSize;
  /** The sizes offered by the page size select, such as [10, 25, 50]. The select is hidden when this is omitted. */
  pageSizeOptions?: readonly number[];
  /** Controlled rows per page. Pair with onPageSizeChange. Defaults to the first of pageSizeOptions. */
  pageSize?: number;
  /** Initial rows per page when uncontrolled. */
  defaultPageSize?: number;
  /** Called with the new size. Choosing a size also returns to page 1, so the first row stays in view. */
  onPageSizeChange?: (pageSize: number) => void;
  /** Replaces the visible and spoken words, for another language. */
  labels?: Partial<PaginationLabels>;
  /** Where the list of page sizes mounts. Pass an element inside a themed subtree to inherit its theme. */
  container?: SelectProps["container"];
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLElement>;
}

const sizeClass: Record<ControlSize, string> = {
  sm: "h-(--merino-control-h-sm) min-w-(--merino-control-h-sm) px-1.5 text-ui-sm",
  md: "h-(--merino-control-h-md) min-w-(--merino-control-h-md) px-2 text-ui-base",
  lg: "h-(--merino-control-h-lg) min-w-(--merino-control-h-lg) px-2.5 text-ui-base",
};

const variantClass: Record<PaginationVariant, string> = {
  ghost:
    "border-(--merino-control-edge) bg-transparent text-fg hover:bg-fill-hover active:bg-fill-hover",
  outline:
    "border-(--merino-control-edge) bg-fill text-fg hover:bg-fill-hover active:bg-fill-hover",
};

// The current page is the one raised piece, whatever the look.
const currentClass = cn(
  "border-(--merino-control-edge) bg-piece text-accent-text shadow-ui-lift",
  "forced-colors:forced-color-adjust-none forced-colors:border-[Highlight]! forced-colors:bg-[Highlight]! forced-colors:text-[HighlightText]! forced-colors:focus-visible:outline-2! forced-colors:focus-visible:-outline-offset-4! forced-colors:focus-visible:outline-[HighlightText]!",
);

interface ItemProps {
  slot: string;
  label: string;
  href: string | undefined;
  current?: boolean;
  disabled?: boolean;
  variant: PaginationVariant;
  size: ControlSize;
  onSelect: () => void;
  children: ReactNode;
}

function PageItem({
  slot,
  label,
  href,
  current = false,
  disabled = false,
  variant,
  size,
  onSelect,
  children,
}: ItemProps) {
  const { Link } = useUiComponents();
  const className = cn(
    "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-button border font-(--merino-label-weight) tabular-nums select-none",
    "transition-[background-color,box-shadow,scale] duration-(--merino-dur-fast) ease-(--merino-ease-standard)",
    "not-data-disabled:active:scale-(--merino-press-scale) not-data-disabled:active:duration-(--merino-press-in)",
    "pointer-coarse:min-h-(--merino-hit-min) pointer-coarse:min-w-(--merino-hit-min)",
    "data-disabled:cursor-not-allowed data-disabled:text-fg-disabled data-disabled:hover:bg-transparent",
    sizeClass[size],
    current ? currentClass : variantClass[variant],
  );
  const hooks = {
    "data-slot": slot,
    "aria-label": label,
    "aria-current": current ? ("page" as const) : undefined,
    "data-current": current ? "" : undefined,
  };
  if (href !== undefined && !disabled) {
    return (
      <Link
        {...hooks}
        href={href}
        className={className}
        onClick={(event) => {
          if (!event.defaultPrevented) onSelect();
        }}
      >
        {children}
      </Link>
    );
  }
  return (
    <BaseButton {...hooks} disabled={disabled} className={className} onClick={onSelect}>
      {children}
    </BaseButton>
  );
}

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="size-4 [[dir=rtl]_&:not([dir=rtl]_[dir=ltr]_*)]:-scale-x-100"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={direction === "left" ? "m10 3.5-4.5 4.5 4.5 4.5" : "m6 3.5 4.5 4.5-4.5 4.5"} />
    </svg>
  );
}

/** Page navigation: previous, numbered pages with ellipses, next. Pages are buttons, or links with getHref. */
export function Pagination({
  page,
  defaultPage = 1,
  onPageChange,
  pageCount,
  siblingCount = 1,
  boundaryCount = 1,
  getHref,
  pageSizeOptions,
  pageSize,
  defaultPageSize,
  onPageSizeChange,
  variant = "ghost",
  size = "md",
  labels,
  container,
  className,
  style,
  render,
  ref,
  ...props
}: PaginationProps) {
  const text = { ...defaultLabels, ...labels };
  const [raw, setPage] = useControllableState({
    value: page,
    defaultValue: defaultPage,
    onChange: onPageChange,
  });
  const [rows, setRows] = useControllableState({
    value: pageSize,
    defaultValue: defaultPageSize ?? pageSizeOptions?.[0],
    onChange: onPageSizeChange ? (next) => next !== undefined && onPageSizeChange(next) : undefined,
  });
  const current = Math.min(Math.max(raw, 1), Math.max(pageCount, 1));
  const items = getPageRange({ page: current, pageCount, siblingCount, boundaryCount });
  const hooks = {
    "data-slot": "pagination",
    "data-size": size,
    "data-variant": variant,
  } as Record<`data-${string}`, string>;
  const hrefFor = (target: number) => getHref?.(target);

  return useRender({
    defaultTagName: "nav",
    render,
    ref,
    props: mergeProps<"nav">(
      {
        "aria-label": text.nav,
        ...hooks,
        style,
        className: cn(
          // Beside text in a row the text gives way first, so pages wrap only when the pager has the whole row.
          "inline-flex max-w-full shrink-0",
          pageSizeOptions && "flex-wrap items-center gap-x-6 gap-y-2",
          className,
        ),
        children: (
          <>
            {pageSizeOptions && (
              <Select
                label={text.pageSize}
                size={size}
                container={container}
                className="w-auto flex-row items-center gap-2 [&_[data-slot=select-label]]:whitespace-nowrap [&_[data-slot=select-trigger]]:w-auto [&_[data-slot=select-trigger]]:min-w-20"
                options={pageSizeOptions.map((n) => ({ value: String(n), label: String(n) }))}
                value={rows === undefined ? null : String(rows)}
                placeholder=""
                onValueChange={(next) => {
                  if (next === null) return;
                  setRows(Number(next));
                  setPage(1);
                }}
              />
            )}
            <ul className="m-0 flex list-none flex-wrap items-center gap-1 p-0">
              <li>
                <PageItem
                  slot="pagination-previous"
                  label={text.previous}
                  href={hrefFor(current - 1)}
                  disabled={current <= 1}
                  variant={variant}
                  size={size}
                  onSelect={() => setPage(current - 1)}
                >
                  <Chevron direction="left" />
                </PageItem>
              </li>
              {items.map((item) =>
                typeof item === "number" ? (
                  <li key={item}>
                    <PageItem
                      slot="pagination-page"
                      label={text.page(item)}
                      href={hrefFor(item)}
                      current={item === current}
                      variant={variant}
                      size={size}
                      onSelect={() => setPage(item)}
                    >
                      {item}
                    </PageItem>
                  </li>
                ) : (
                  <li
                    key={item}
                    aria-hidden="true"
                    data-slot="pagination-ellipsis"
                    className={cn(
                      "inline-flex items-center justify-center text-fg-muted select-none",
                      // As wide as a page's touch target, so the lines break at the same place on every page.
                      "pointer-coarse:min-w-(--merino-hit-min)",
                      sizeClass[size],
                    )}
                  >
                    …
                  </li>
                ),
              )}
              <li>
                <PageItem
                  slot="pagination-next"
                  label={text.next}
                  href={hrefFor(current + 1)}
                  disabled={current >= pageCount}
                  variant={variant}
                  size={size}
                  onSelect={() => setPage(current + 1)}
                >
                  <Chevron direction="right" />
                </PageItem>
              </li>
            </ul>
          </>
        ),
      },
      props,
    ),
  });
}
