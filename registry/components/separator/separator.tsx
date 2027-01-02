"use client";

import type { CSSProperties, ReactNode, Ref } from "react";
import { Separator as BaseSeparator } from "@base-ui/react/separator";
import { cn } from "@merino-ui/core";

export interface SeparatorProps extends Omit<
  BaseSeparator.Props,
  "className" | "style" | "ref" | "children"
> {
  /** Text centred on the line, such as "or continue with email". Horizontal only. */
  label?: ReactNode;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

export function Separator({
  orientation = "horizontal",
  label,
  className,
  ref,
  "aria-label": ariaLabel,
  ...props
}: SeparatorProps) {
  const vertical = orientation === "vertical";
  const labelled = label !== undefined && label !== null && !vertical;
  return (
    <BaseSeparator
      ref={ref}
      data-slot="separator"
      data-labelled={labelled ? "" : undefined}
      orientation={orientation}
      {...(labelled && ariaLabel === undefined && typeof label === "string"
        ? { "aria-label": label }
        : { "aria-label": ariaLabel })}
      className={cn(
        "shrink-0",
        vertical && "self-stretch w-px bg-hairline",
        !vertical && !labelled && "h-px w-full bg-hairline",
        labelled && "flex w-full items-center gap-(--merino-gap-inline)",
        className,
      )}
      {...props}
    >
      {labelled ? (
        <>
          <span aria-hidden="true" data-slot="separator-line" className="h-px flex-1 bg-hairline" />
          <span
            aria-hidden="true"
            data-slot="separator-label"
            className="text-ui-sm leading-ui-body text-fg-muted"
          >
            {label}
          </span>
          <span aria-hidden="true" data-slot="separator-line" className="h-px flex-1 bg-hairline" />
        </>
      ) : null}
    </BaseSeparator>
  );
}
