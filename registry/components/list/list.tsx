"use client";

import type { CSSProperties, HTMLAttributes, ReactNode, Ref } from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "@merino-ui/core";

export type ListVariant = "outline" | "plain";

export interface ListProps extends Omit<
  useRender.ComponentProps<"ul">,
  "className" | "style" | "ref"
> {
  /** Outline draws a card edge around the rows; plain keeps only the hairlines between them. */
  variant?: ListVariant;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLElement>;
}

/** Rows of people, files or records with media, text and actions. Fill it with ListItem. */
export function List({ variant = "outline", className, style, render, ref, ...props }: ListProps) {
  const hooks: Record<`data-${string}`, string | undefined> = {
    "data-slot": "list",
    "data-variant": variant,
  };
  return useRender({
    defaultTagName: "ul",
    render,
    ref,
    props: mergeProps<"ul">(
      {
        ...hooks,
        style,
        className: cn(
          "flex w-full flex-col divide-y divide-hairline text-ui-base leading-ui-body text-fg",
          variant === "outline" && "rounded-card border border-(--merino-control-edge) bg-surface",
          className,
        ),
      },
      props,
    ),
  });
}

export interface ListItemProps extends Omit<HTMLAttributes<HTMLLIElement>, "title"> {
  /** Leading avatar or icon. */
  media?: ReactNode;
  /** The row's main text, such as a name. Put a link here to make the row open something. */
  title: ReactNode;
  /** A second line, such as an email address. */
  description?: ReactNode;
  /** Trailing badges and buttons. Name each button for its row, such as "Actions for Ana Verbeke". */
  actions?: ReactNode;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLLIElement>;
}

export function ListItem({
  media,
  title,
  description,
  actions,
  children,
  className,
  ref,
  ...props
}: ListItemProps) {
  return (
    <li
      ref={ref}
      data-slot="list-item"
      className={cn(
        "flex min-w-0 items-center gap-3 px-4 py-3 in-data-[variant=plain]:px-0",
        className,
      )}
      {...props}
    >
      {media ? (
        <span data-slot="list-item-media" className="flex shrink-0 items-center text-fg-muted">
          {media}
        </span>
      ) : null}
      <span data-slot="list-item-text" className="flex min-w-0 flex-1 flex-col">
        <span
          data-slot="list-item-title"
          className="truncate font-display font-(--merino-weight-medium) text-fg"
        >
          {title}
        </span>
        {description ? (
          <span data-slot="list-item-description" className="truncate text-ui-sm text-fg-muted">
            {description}
          </span>
        ) : null}
        {children}
      </span>
      {actions ? (
        <span data-slot="list-item-actions" className="flex shrink-0 items-center gap-2">
          {actions}
        </span>
      ) : null}
    </li>
  );
}
