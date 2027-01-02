"use client";

import type { CSSProperties, ReactNode, Ref } from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn, lineDirection, type ControlSize } from "@merino-ui/core";
import { RatingStars, ratingToneClass, type RatingTone } from "../rating-stars/rating-stars";

export type RatingBadgeVariant = "plain" | "outline" | "raised";

export interface RatingBadgeProps extends Omit<
  useRender.ComponentProps<"div">,
  "children" | "className" | "ref" | "style" | "title"
> {
  /** What was won or rated, such as "Best design tool". */
  title: ReactNode;
  /** The line under the title, such as "2,000+ reviews". */
  description?: ReactNode;
  /** The rating, from 0 to 5, drawn to the nearest half star. Defaults to 5. */
  rating?: number;
  /** What a screen reader says in place of "Rated 5 out of 5", for a page in another language. */
  ratingLabel?: string;
  /** Plain has no frame, outline draws a hairline card, raised a card with a shadow. Defaults to plain. */
  variant?: RatingBadgeVariant;
  /** Size of the text, the stars and the laurels together. Defaults to md. */
  size?: ControlSize;
  /** Colour of the stars. Defaults to gold. */
  tone?: RatingTone;
  /** Draws a laurel branch on either side. Defaults to true. */
  laurels?: boolean;
  /** Colour of the laurels. Defaults to gold. */
  laurelTone?: RatingTone;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLElement>;
}

const LEAF = "M0 0C-5 -2 -6.4 -8.6 -2 -13.6Q0 -15.6 2 -13.6C6.4 -8.6 5 -2 0 0Z";

/** Where each leaf sits on the stem, from the foot up: x, y, turn in degrees and scale. */
type LeafPlace = readonly [x: number, y: number, turn: number, scale: number];

const outerLeaves: LeafPlace[] = [
  [36.3, 82.5, -103, 0.89],
  [22.7, 68.9, -79, 0.96],
  [16.3, 51.2, -53, 0.97],
  [18.2, 32.5, -27, 0.9],
  [28, 16.3, -2, 0.83],
  [33.7, 11.3, 53, 0.8],
];
const innerLeaves: LeafPlace[] = [
  [33.6, 80.6, -9, 0.76],
  [21.1, 66.1, 16, 0.83],
  [16, 48, 41, 0.83],
  [19.3, 29.5, 67, 0.77],
  [30.4, 14, 92, 0.71],
];

const variantClass: Record<RatingBadgeVariant, string> = {
  plain: "border-transparent [--rating-badge-pad:0px]",
  outline:
    "border-(--merino-card-border) bg-surface shadow-(--merino-card-shadow) [--rating-badge-pad:var(--merino-card-pad)]",
  raised:
    "border-(--merino-card-border) bg-surface-raised shadow-ui-md [--rating-badge-pad:var(--merino-card-pad)]",
};

const sizeClass: Record<
  ControlSize,
  {
    laurel: string;
    beside: string;
    content: string;
    stars: string;
    arc: string;
    title: string;
    description: string;
  }
> = {
  sm: {
    laurel: "h-16",
    beside: "[--rating-badge-laurel:2.25rem]",
    content: "min-h-16",
    stars: "mb-1",
    arc: "*:nth-1:top-1 *:nth-2:top-px *:nth-4:top-px *:nth-5:top-1",
    title: "text-ui-base",
    description: "text-ui-xs",
  },
  md: {
    laurel: "h-22",
    beside: "[--rating-badge-laurel:3.25rem]",
    content: "min-h-22",
    stars: "mb-1.5",
    arc: "*:nth-1:top-1.25 *:nth-2:top-px *:nth-4:top-px *:nth-5:top-1.25",
    title: "text-ui-xl",
    description: "text-ui-sm",
  },
  lg: {
    laurel: "h-30",
    beside: "[--rating-badge-laurel:4.25rem]",
    content: "min-h-30",
    stars: "mb-2",
    arc: "*:nth-1:top-1.5 *:nth-2:top-0.5 *:nth-4:top-0.5 *:nth-5:top-1.5",
    title: "text-ui-3xl",
    description: "text-ui-lg",
  },
};

function leaves(places: LeafPlace[]) {
  return places.map(([x, y, turn, scale]) => (
    <path
      key={`${x} ${y}`}
      d={LEAF}
      transform={`translate(${x} ${y}) rotate(${turn}) scale(${scale})`}
    />
  ));
}

/**
 * One branch, bowed to the left; the other is its mirror image. Both are placed by left and right, not
 * by start and end: swapped on a right-to-left page they would bow away from the text.
 */
function Laurel({
  side,
  tone,
  className,
}: {
  side: "left" | "right";
  tone: RatingTone;
  className: string;
}) {
  return (
    <svg
      viewBox="4 3 42 86"
      fill="currentColor"
      aria-hidden="true"
      data-slot="rating-badge-laurel"
      data-side={side}
      data-tone={tone}
      className={cn(
        "absolute inset-y-0 my-auto w-auto",
        side === "left" ? "left-(--rating-badge-pad)" : "right-(--rating-badge-pad) -scale-x-100",
        ratingToneClass[tone],
        className,
      )}
    >
      <g opacity="0.5">
        <path
          d="M44.8 86.8A46 44 0 0 1 33.7 11.3"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        {leaves(innerLeaves)}
      </g>
      {leaves(outerLeaves)}
    </svg>
  );
}

/** An English line keeps its reading order on a right-to-left page, and an Arabic one on a page like this. */
function OwnDirection({ words }: { words: ReactNode }) {
  return <span dir={lineDirection(words)}>{words}</span>;
}

/** Stars, a title and a review count between two laurel branches. Make it a link with render={<a href="…" />}. */
export function RatingBadge({
  title,
  description,
  rating = 5,
  ratingLabel,
  variant = "plain",
  size = "md",
  tone = "gold",
  laurels = true,
  laurelTone = "gold",
  className,
  style,
  render,
  ref,
  ...props
}: RatingBadgeProps) {
  const look = sizeClass[size];
  const hooks = {
    "data-slot": "rating-badge",
    "data-variant": variant,
    "data-size": size,
  } as Record<`data-${string}`, string>;
  return useRender({
    defaultTagName: "div",
    render,
    ref,
    props: mergeProps<"div">(
      {
        ...hooks,
        style,
        className: cn(
          "relative inline-flex w-fit max-w-full items-center justify-center rounded-card border py-(--rating-badge-pad) text-center align-middle text-fg",
          laurels
            ? "px-[calc(var(--rating-badge-pad)+var(--rating-badge-laurel))]"
            : "px-(--rating-badge-pad)",
          laurels && look.beside,
          variantClass[variant],
          className,
        ),
        children: (
          <>
            {laurels ? <Laurel side="left" tone={laurelTone} className={look.laurel} /> : null}
            <div
              data-slot="rating-badge-content"
              className={cn(
                "flex min-w-0 flex-col items-center justify-center",
                laurels && look.content,
              )}
            >
              <RatingStars
                rating={rating}
                size={size}
                tone={tone}
                {...(ratingLabel === undefined ? null : { label: ratingLabel })}
                className={cn(
                  look.stars,
                  // The row rises to the middle star, which closes the wreath the branches begin.
                  laurels && look.arc,
                )}
              />
              <div
                data-slot="rating-badge-title"
                className={cn(
                  "font-display leading-ui-title font-(--merino-weight-title) tracking-ui-title text-balance in-[a:hover]:underline",
                  look.title,
                )}
              >
                <OwnDirection words={title} />
              </div>
              {description ? (
                <div
                  data-slot="rating-badge-description"
                  className={cn(
                    "mt-0.5 leading-ui-body text-balance text-fg-muted",
                    look.description,
                  )}
                >
                  <OwnDirection words={description} />
                </div>
              ) : null}
            </div>
            {laurels ? <Laurel side="right" tone={laurelTone} className={look.laurel} /> : null}
          </>
        ),
      },
      props,
    ),
  });
}
