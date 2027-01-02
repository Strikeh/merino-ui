"use client";

import type { ComponentProps, CSSProperties, Ref } from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "@merino-ui/core";

export type GlassStrength = "clear" | "balanced" | "dense";

export interface BackdropProps extends Omit<
  useRender.ComponentProps<"div">,
  "className" | "style" | "ref"
> {
  /** The picture behind the glass. Without one the Backdrop draws a quiet plain ground. */
  src?: string;
  /** Says what the picture shows. Leave it out when the picture is only decoration. */
  alt?: string;
  /** How much of the picture comes through every panel inside. Without it, the surrounding value. */
  strength?: GlassStrength;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLElement>;
}

/** A picture with glass on it: everything inside takes the glass surface. */
export function Backdrop({
  src,
  alt = "",
  strength,
  className,
  style,
  render,
  ref,
  children,
  ...props
}: BackdropProps) {
  const hooks = {
    "data-slot": "backdrop",
    "data-surface": "glass",
    "data-glass": strength,
  } as Record<`data-${string}`, string>;
  return useRender({
    defaultTagName: "div",
    render,
    ref,
    props: mergeProps<"div">(
      {
        ...hooks,
        className: cn(
          "relative isolate flex min-h-(--merino-backdrop-height,24rem) w-full items-center justify-center overflow-hidden rounded-card p-4 text-fg sm:p-8",
          "bg-(--merino-backdrop-ground,var(--merino-stage))",
          className,
        ),
        style,
        children: (
          <>
            {src ? (
              <img
                data-slot="backdrop-picture"
                src={src}
                alt={alt}
                className="absolute inset-0 -z-10 size-full object-cover"
              />
            ) : null}
            {children}
          </>
        ),
      },
      props,
    ),
  });
}

export interface BackdropPanelProps extends ComponentProps<"div"> {
  ref?: Ref<HTMLDivElement>;
}

/** The readable pane on the picture. It holds any component. */
export function BackdropPanel({ className, ref, ...props }: BackdropPanelProps) {
  return (
    <div
      ref={ref}
      data-slot="backdrop-panel"
      // The foundation turns every [data-pane] in a glass surface into one blurred pane.
      data-pane=""
      className={cn(
        "relative flex w-full max-w-sm flex-col gap-(--merino-gap-stack) rounded-card border border-hairline bg-surface p-[calc(var(--merino-card-pad)*1.25)] text-start text-fg shadow-ui-md",
        className,
      )}
      {...props}
    />
  );
}
