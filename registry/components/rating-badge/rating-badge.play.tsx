"use client";

import type { RatingTone } from "../rating-stars/rating-stars";
import { RatingBadge, type RatingBadgeVariant } from "./rating-badge";

type Values = Record<string, string | number | boolean>;

const TITLE = "Best design tool";
const DESCRIPTION = "2,000+ reviews";

/** The one badge the settings panel changes. */
export function Play({ values }: { values: Values }) {
  return (
    <RatingBadge
      title={TITLE}
      description={DESCRIPTION}
      rating={Number(values.rating)}
      size={values.size as "sm" | "md" | "lg"}
      variant={values.variant as RatingBadgeVariant}
      tone={values.tone as RatingTone}
      laurels={values.laurels === true}
      laurelTone={values.laurelTone as RatingTone}
    />
  );
}

const frames: Record<string, string> = {
  plain: "border-transparent",
  outline: "border-border-strong",
  raised: "border-hairline bg-surface shadow-ui-md",
};

export function Sample({ value }: { value: string | number }) {
  return (
    <span
      className={`block rounded-control border px-2 text-ui-sm font-semibold text-fg ${frames[value]}`}
    >
      Best
    </span>
  );
}

export function snippet() {
  return { props: [`title="${TITLE}"`, `description="${DESCRIPTION}"`] };
}
