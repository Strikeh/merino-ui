import { RatingBadge } from "./rating-badge";

export function ReviewsBadge({ count }: { count: string }) {
  return <RatingBadge title="Best design tool" description={`${count} reviews`} rating={4.5} />;
}
