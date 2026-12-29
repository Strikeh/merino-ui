"use client";

import { useId, type CSSProperties, type Ref } from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn, useUiComponents } from "@merino-ui/core";
import { storeArtwork, type ArtworkShape, type StoreArtwork } from "./mobile-app-store-artwork";

export type MobileAppStore = "google-play" | "app-store" | "galaxy-store";
export type MobileAppStoreButtonVariant = "filled" | "outline";
export type MobileAppStoreButtonSize = "md" | "lg";

export interface MobileAppStoreButtonProps extends Omit<
  useRender.ComponentProps<"a">,
  "className" | "style" | "ref"
> {
  /** The store the button leads to. */
  store: MobileAppStore;
  /** The app's own page in that store. */
  href: string;
  /**
   * Filled is the black badge, outline the white one with a thin edge. Google Play publishes no white
   * badge, so outline draws the filled one there.
   */
  variant?: MobileAppStoreButtonVariant;
  /** Height of the badge: 40 or 48 px. */
  size?: MobileAppStoreButtonSize;
  /**
   * The store's own badge in another language, as a picture whose alt text says its words. It takes
   * the place of the English badge and names the link.
   */
  children?: useRender.ComponentProps<"a">["children"];
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLElement>;
}

// Not the control height tokens: Apple asks for 40 px at least, and theirs go below it.
const sizeClass: Record<MobileAppStoreButtonSize, string> = {
  md: "h-10",
  lg: "h-12",
};

function Badge({ art, shapes }: { art: StoreArtwork; shapes: readonly ArtworkShape[] }) {
  // A gradient is found by id across the page, so two badges must not share one: the browser drops
  // the colour of both when the badge that owns the gradient is hidden.
  const id = useId();
  return (
    // A badge is a fraction of a pixel wide, and a browser clips a drawing at whole pixels: without
    // overflow-visible its edge goes missing at the end side in some places on a page.
    <svg aria-hidden="true" viewBox={`0 0 ${art.width} ${art.height}`} className="overflow-visible">
      {shapes.map(({ d, fill, line, opacity }, index) => {
        if (typeof fill === "string") {
          return (
            <path
              key={index}
              d={d}
              fill={fill}
              opacity={opacity}
              {...(line ? { stroke: fill, strokeWidth: line } : null)}
            />
          );
        }
        const gradientId = `${id}-${index}`;
        const { stops, ...place } = fill;
        const Gradient = "r" in place ? "radialGradient" : "linearGradient";
        return (
          <g key={index}>
            <Gradient id={gradientId} gradientUnits="userSpaceOnUse" {...place}>
              {stops.map(([offset, color, stopOpacity]) => (
                <stop key={offset} offset={offset} stopColor={color} stopOpacity={stopOpacity} />
              ))}
            </Gradient>
            <path d={d} fill={`url(#${gradientId})`} opacity={opacity} />
          </g>
        );
      })}
    </svg>
  );
}

/**
 * A link to an app's page in a store, drawn as that store's own badge. The stores decide how a badge
 * may be shown, so it takes no theme colour, never moves and is not mirrored from right to left.
 */
export function MobileAppStoreButton({
  store,
  href,
  variant = "filled",
  size = "md",
  className,
  style,
  render,
  children,
  ref,
  ...props
}: MobileAppStoreButtonProps) {
  const { Link } = useUiComponents();
  const art: StoreArtwork = storeArtwork[store];
  const own = children === undefined || children === null;
  const shown: MobileAppStoreButtonVariant = art.outline ? variant : "filled";
  const data: Record<`data-${string}`, string> = {
    "data-slot": "mobile-app-store-button",
    "data-store": store,
    "data-variant": shown,
    "data-size": size,
  };
  return useRender({
    render: render ?? <Link href={href} />,
    ref,
    props: mergeProps<"a">(
      {
        ...data,
        href,
        "aria-label": own ? art.label : undefined,
        style: {
          borderRadius: `${(100 * art.corner) / art.width}% / ${(100 * art.corner) / art.height}%`,
          ...style,
        },
        className: cn(
          "inline-flex w-fit shrink-0 align-middle text-ui-sm text-fg pointer-coarse:min-h-(--merino-hit-min)",
          "[&>*]:block [&>*]:h-full [&>*]:w-auto [&>*]:max-w-none",
          sizeClass[size],
          className,
        ),
        children: own ? <Badge art={art} shapes={art[shown] ?? art.filled} /> : children,
      },
      props,
    ),
  });
}
