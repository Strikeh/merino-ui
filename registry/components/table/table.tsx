"use client";

import type { ComponentProps, CSSProperties, ReactNode, Ref } from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "@merino-ui/core";

export type TableDensity = "compact" | "standard" | "comfortable";
export type TableAlign = "start" | "center" | "end";

const alignClass: Record<TableAlign, string> = {
  start: "text-start",
  center: "text-center",
  end: "text-end",
};

export interface TableProps extends Omit<
  ComponentProps<"div">,
  "className" | "style" | "ref" | "children"
> {
  /** Row height and padding. Follows the page's data-density when omitted. */
  density?: TableDensity;
  /** Tints every second body row. */
  striped?: boolean;
  /** Keeps the header row at the top of the scroll area. Give the table a max height to scroll. */
  stickyHeader?: boolean;
  children?: ReactNode;
  /** Applied to the scroll wrapper, which is the root element. */
  className?: string;
  style?: CSSProperties;
  /** Points at the scroll wrapper. */
  ref?: Ref<HTMLDivElement>;
  /** Reach the inner table element, for example to set its aria attributes. */
  tableRef?: Ref<HTMLTableElement>;
}

/**
 * A static, styled table. The root is a scroll wrapper that takes keyboard focus so a wide table
 * can be scrolled without a mouse; it becomes a named region when you pass aria-label or
 * aria-labelledby. Sorting, selection and paging are not part of it.
 */
export function Table({
  density,
  striped = false,
  stickyHeader = false,
  className,
  style,
  children,
  ref,
  tableRef,
  ...props
}: TableProps) {
  const named = props["aria-label"] !== undefined || props["aria-labelledby"] !== undefined;
  return (
    <div
      ref={ref}
      data-slot="table"
      data-density={density}
      data-striped={striped ? "" : undefined}
      data-sticky-header={stickyHeader ? "" : undefined}
      // A scrollable region must be reachable by keyboard so a wide table can scroll without a mouse.
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      {...(named ? { role: "region" } : {})}
      style={style}
      className={cn(
        "group/table relative w-full overflow-auto rounded-card border border-(--merino-control-edge) bg-surface text-fg",
        className,
      )}
      {...props}
    >
      <table
        ref={tableRef}
        data-slot="table-element"
        className="w-full border-collapse text-start text-ui-base leading-ui-body"
      >
        {children}
      </table>
    </div>
  );
}

type PartProps<Tag extends "thead" | "tbody" | "tfoot" | "tr" | "th" | "td" | "caption", T> = Omit<
  useRender.ComponentProps<Tag>,
  "className" | "style" | "ref" | "align"
> & {
  className?: string;
  style?: CSSProperties;
  ref?: Ref<T>;
};

function useTablePart<Tag extends "thead" | "tbody" | "tfoot" | "tr" | "th" | "td" | "caption">(
  tag: Tag,
  slot: string,
  classes: string,
  { className, style, render, ref, ...props }: PartProps<Tag, HTMLElement>,
  hooks: Record<string, string | undefined> = {},
) {
  return useRender({
    defaultTagName: tag,
    render,
    ref,
    props: mergeProps<"div">(
      { "data-slot": slot, ...hooks, style, className: cn(classes, className) } as Record<
        string,
        unknown
      >,
      props as Record<string, unknown>,
    ),
  });
}

export type TableCaptionProps = PartProps<"caption", HTMLTableCaptionElement>;

/** The table's visible title. Without one, name the table through aria-label on Table. */
export function TableCaption(props: TableCaptionProps) {
  return useTablePart(
    "caption",
    "table-caption",
    "caption-top px-(--merino-control-px-md) py-3 text-start text-ui-sm text-fg-muted",
    props,
  );
}

export type TableHeaderProps = PartProps<"thead", HTMLTableSectionElement>;

export function TableHeader(props: TableHeaderProps) {
  return useTablePart(
    "thead",
    "table-header",
    "border-b border-hairline bg-surface group-data-sticky-header/table:sticky group-data-sticky-header/table:top-0 group-data-sticky-header/table:z-10",
    props,
  );
}

export type TableBodyProps = PartProps<"tbody", HTMLTableSectionElement>;

export function TableBody(props: TableBodyProps) {
  return useTablePart("tbody", "table-body", "[&>tr:last-child]:border-b-0", props);
}

export type TableFooterProps = PartProps<"tfoot", HTMLTableSectionElement>;

export function TableFooter(props: TableFooterProps) {
  return useTablePart(
    "tfoot",
    "table-footer",
    "border-t border-hairline font-(--merino-weight-medium)",
    props,
  );
}

export type TableRowProps = PartProps<"tr", HTMLTableRowElement> & {
  /** Marks the row as chosen. Only styles it; the table keeps no selection. */
  selected?: boolean;
};

export function TableRow({ selected = false, ...props }: TableRowProps) {
  return useTablePart(
    "tr",
    "table-row",
    [
      "border-b border-hairline",
      "transition-colors duration-(--merino-dur-fast) ease-(--merino-ease-standard)",
      "group-data-striped/table:even:bg-fill hover:bg-fill group-data-striped/table:hover:bg-fill-hover data-selected:bg-accent-subtle group-data-striped/table:data-selected:even:bg-accent-subtle",
      // In forced colors, lines on each cell rather than an outline on the row: a pinned cell paints over its
      // row's outline, and that mode drops gradients. A cell the caller made sticky by class stays sticky.
      "forced-colors:data-selected:[&>*:not(.sticky)]:relative forced-colors:data-selected:*:after:pointer-events-none forced-colors:data-selected:*:after:absolute forced-colors:data-selected:*:after:inset-0 forced-colors:data-selected:*:after:border-y-2 forced-colors:data-selected:*:after:border-[Highlight] forced-colors:data-selected:*:after:content-['']",
    ].join(" "),
    props,
    { "data-selected": selected ? "" : undefined },
  );
}

export type TableHeadProps = PartProps<"th", HTMLTableCellElement> & {
  /** Defaults to "col". Use "row" for a header that names a row. */
  scope?: "col" | "row" | "colgroup" | "rowgroup";
  align?: TableAlign;
};

/** A header cell. */
export function TableHead({ scope = "col", align = "start", ...props }: TableHeadProps) {
  return useTablePart(
    "th",
    "table-head",
    cn(
      "h-(--merino-control-h-md) px-(--merino-control-px-md) text-ui-sm font-(--merino-label-weight) whitespace-nowrap text-fg-muted font-(family-name:--merino-label-font) [text-transform:var(--merino-label-case)] tracking-(--merino-label-tracking)",
      alignClass[align],
    ),
    props,
    { scope, "data-align": align },
  );
}

export type TableCellProps = PartProps<"td", HTMLTableCellElement> & {
  align?: TableAlign;
  /** Right-aligns by default and uses figures of equal width, so columns of numbers line up. */
  numeric?: boolean;
};

export function TableCell({ align, numeric = false, ...props }: TableCellProps) {
  const resolved: TableAlign = align ?? (numeric ? "end" : "start");
  return useTablePart(
    "td",
    "table-cell",
    cn(
      "h-(--merino-control-h-md) px-(--merino-control-px-md) py-2 align-middle",
      alignClass[resolved],
      numeric && "tabular-nums",
    ),
    props,
    { "data-align": resolved, ...(numeric ? { "data-numeric": "" } : {}) },
  );
}
