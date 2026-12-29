import { RatingBadge } from "./rating-badge";

export function Example() {
  return (
    <RatingBadge
      variant="raised"
      rating={4.5}
      title="Loved by finance teams"
      description="Read all 1,204 reviews"
      render={<a href="#reviews" />}
    />
  );
}
