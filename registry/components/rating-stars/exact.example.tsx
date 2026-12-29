import { RatingStars } from "./rating-stars";

export function Example() {
  return (
    <dl className="grid grid-cols-[auto_auto] items-center justify-start gap-x-6 gap-y-3 text-ui-base text-fg-muted">
      <dt>Nearest half</dt>
      <dd>
        <RatingStars rating={4.7} size="lg" showValue />
      </dd>
      <dt>Exact share</dt>
      <dd>
        <RatingStars rating={4.7} precision="exact" size="lg" showValue />
      </dd>
    </dl>
  );
}
