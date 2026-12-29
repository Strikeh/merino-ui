"use client";

import type { CSSProperties, HTMLAttributes, ReactNode, Ref } from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "@merino-ui/core";

export type DescriptionListLayout = "inline" | "stacked";

export interface DescriptionListProps extends Omit<
  useRender.ComponentProps<"dl">,
  "className" | "style" | "ref"
> {
  /** Inline puts each label beside its value from 640 px up; stacked puts it above. */
  layout?: DescriptionListLayout;
  /** Two places the pairs in two columns from 768 px up. */
  columns?: 1 | 2;
  /** Draws a hairline between pairs. */
  dividers?: boolean;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLElement>;
}

/** Label and value pairs, such as the facts of an invoice, as a dl. Fill it with DescriptionItem. */
export function DescriptionList({
  layout = "inline",
  columns = 1,
  dividers = false,
  className,
  style,
  render,
  ref,
  ...props
}: DescriptionListProps) {
  const hooks: Record<`data-${string}`, string | undefined> = {
    "data-slot": "description-list",
    "data-layout": layout,
    "data-columns": String(columns),
    "data-dividers": dividers ? "" : undefined,
  };
  return useRender({
    defaultTagName: "dl",
    render,
    ref,
    props: mergeProps<"dl">(
      {
        ...hooks,
        style,
        className: cn(
          "group/dl grid w-full gap-x-8 text-ui-base leading-ui-body",
          dividers ? "gap-y-0" : "gap-y-3",
          columns === 2 && "md:grid-cols-2",
          className,
        ),
      },
      props,
    ),
  });
}

export interface DescriptionItemProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** The term, such as "Due". */
  label: ReactNode;
  /** The value, such as "23 Dec 2026". */
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

/** One pair: a dt and its dd, grouped in a div as HTML allows inside a dl. */
export function DescriptionItem({
  label,
  children,
  className,
  ref,
  ...props
}: DescriptionItemProps) {
  return (
    <div
      ref={ref}
      data-slot="description-list-item"
      className={cn(
        "flex min-w-0 flex-col gap-1",
        "group-data-[layout=inline]/dl:sm:grid group-data-[layout=inline]/dl:sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] group-data-[layout=inline]/dl:sm:gap-4",
        "group-data-dividers/dl:border-b group-data-dividers/dl:border-border-subtle group-data-dividers/dl:py-3",
        className,
      )}
      {...props}
    >
      <dt data-slot="description-list-label" className="text-fg-muted">
        {label}
      </dt>
      <dd data-slot="description-list-value" className="min-w-0 break-words text-fg">
        {children}
      </dd>
    </div>
  );
}
