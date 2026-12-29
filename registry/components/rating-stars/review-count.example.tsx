import { RatingStars } from "./rating-stars";

export function Example() {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <RatingStars rating={4.5} showValue />
      <a
        href="#reviews"
        className="inline-flex items-center text-ui-sm text-accent-text underline underline-offset-2 pointer-coarse:min-h-(--merino-hit-min)"
      >
        2,431 reviews
      </a>
    </div>
  );
}
