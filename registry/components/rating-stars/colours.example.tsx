import { RatingStars } from "./rating-stars";

export function Example() {
  return (
    <div className="grid justify-items-start gap-4">
      <RatingStars rating={4.5} size="sm" />
      <RatingStars rating={4.5} tone="accent" />
      <RatingStars rating={4.5} tone="neutral" />
      <RatingStars
        rating={4.5}
        size="lg"
        className="text-(--merino-success-mark,var(--merino-success))"
      />
    </div>
  );
}
