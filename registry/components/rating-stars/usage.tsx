import { RatingStars } from "./rating-stars";

export function ProductRating({ average }: { average: number }) {
  return <RatingStars rating={average} showValue />;
}
