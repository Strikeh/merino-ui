"use client";

import { RatingStars, type RatingPrecision, type RatingTone } from "./rating-stars";

type Values = Record<string, string | number | boolean>;

/** The one rating the settings panel changes. */
export function Play({ values }: { values: Values }) {
  return (
    <RatingStars
      rating={Number(values.rating)}
      precision={values.precision as RatingPrecision}
      size={values.size as "sm" | "md" | "lg"}
      tone={values.tone as RatingTone}
      showValue={values.showValue === true}
    />
  );
}
