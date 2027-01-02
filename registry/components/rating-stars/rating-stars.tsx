import type { ComponentProps, CSSProperties, Ref } from "react";
import { cn, type ControlSize } from "@merino-ui/core";

export type RatingTone = "gold" | "accent" | "neutral";
export type RatingPrecision = "half" | "exact";

export interface RatingStarsProps extends Omit<
  ComponentProps<"span">,
  "className" | "style" | "ref" | "children" | "role"
> {
  /** The rating, from 0 to 5. A number outside that range counts as its nearest end. */
  rating: number;
  /** Fills the last star by halves, or to the exact share; the number keeps one decimal. Defaults to half. */
  precision?: RatingPrecision;
  /** Star size: 12, 16 or 20 px. Defaults to md. */
  size?: ControlSize;
  /** Colour of the filled stars; a text colour class sets any other. Defaults to gold. */
  tone?: RatingTone;
  /** Writes the rating as a number after the stars. Defaults to false. */
  showValue?: boolean;
  /** What a screen reader says in place of "Rated 3.5 out of 5", for a page in another language. */
  label?: string;
  /** Language the number is written in, such as "nl" for 3,5. Defaults to en, as the sentence is. */
  locale?: string;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLSpanElement>;
}

const STARS = [0, 1, 2, 3, 4];

/** Set on the root and not on each star, so a caller's text colour class recolours them all. */
export const ratingToneClass: Record<RatingTone, string> = {
  gold: "text-(--merino-warning-mark,var(--merino-warning))",
  accent: "text-track-on",
  neutral: "text-fg-muted",
};

const sizeClass: Record<ControlSize, { row: string; star: string; value: string }> = {
  sm: { row: "gap-1", star: "size-3", value: "ms-0.5 text-ui-sm" },
  md: { row: "gap-1", star: "size-4", value: "ms-1 text-ui-base" },
  lg: { row: "gap-1.5", star: "size-5", value: "ms-1 text-ui-xl" },
};

// The star reaches both sides of its box, so a fill of half the box is half the star.
function Star({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
      className={cn("block max-w-none", className)}
    >
      <path d="M8.4 1.91Q10 -1.03 11.6 1.91L12.97 4.41Q13.72 5.79 15.26 6.08L18.06 6.6Q21.36 7.22 19.05 9.65L17.1 11.72Q16.02 12.86 16.22 14.42L16.59 17.24Q17.02 20.57 13.99 19.13L11.42 17.91Q10 17.24 8.58 17.91L6.01 19.13Q2.98 20.57 3.41 17.24L3.78 14.42Q3.98 12.86 2.9 11.72L0.95 9.65Q-1.36 7.22 1.94 6.6L4.74 6.08Q6.28 5.79 7.03 4.41Z" />
    </svg>
  );
}

/** A rating from 0 to 5 as five stars, read out as "Rated 3.5 out of 5". It shows a rating and takes none. */
export function RatingStars({
  rating,
  precision = "half",
  size = "md",
  tone = "gold",
  showValue = false,
  label,
  locale = "en",
  className,
  ref,
  ...props
}: RatingStarsProps) {
  const value = Math.min(5, Math.max(0, rating));
  const filled = precision === "half" ? Math.round(value * 2) / 2 : value;
  const written = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(value);
  const look = sizeClass[size];

  return (
    <span
      ref={ref}
      role="img"
      aria-label={label ?? `Rated ${written} out of 5`}
      data-slot="rating-stars"
      data-size={size}
      data-tone={tone}
      className={cn(
        "inline-flex w-fit shrink-0 items-center align-middle",
        look.row,
        ratingToneClass[tone],
        className,
      )}
      {...props}
    >
      {STARS.map((index) => {
        const share = Math.min(1, Math.max(0, filled - index));
        return (
          <span key={index} data-slot="rating-stars-star" className="relative block shrink-0">
            <Star className={cn("text-track", look.star)} />
            {share > 0 ? (
              // Cut by width from the start edge, so the fill begins at the right on a right-to-left page.
              <span
                data-slot="rating-stars-fill"
                style={{ width: `${share * 100}%` }}
                className="absolute inset-y-0 start-0 overflow-hidden"
              >
                <Star className={look.star} />
              </span>
            ) : null}
          </span>
        );
      })}
      {showValue ? (
        <span
          data-slot="rating-stars-value"
          className={cn(
            "leading-none font-(--merino-weight-medium) text-fg tabular-nums",
            look.value,
          )}
        >
          {written}
        </span>
      ) : null}
    </span>
  );
}
