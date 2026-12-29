import { Avatar, AvatarFallback } from "../avatar/avatar";
import { RatingStars } from "./rating-stars";

const reviews = [
  {
    name: "Ines Okafor",
    initials: "IO",
    rating: 5,
    text: "We moved every invoice over in an afternoon, and nobody asked for the old tool back.",
  },
  {
    name: "Tomás Rey",
    initials: "TR",
    rating: 3.5,
    text: "Fast and clear. I still miss a way to split one payment over two projects.",
  },
];

export function Example() {
  return (
    <ul className="w-full max-w-lg divide-y divide-border-subtle">
      {reviews.map((review) => (
        <li key={review.name} className="flex gap-3 py-4 first:pt-0 last:pb-0">
          <Avatar>
            <AvatarFallback>{review.initials}</AvatarFallback>
          </Avatar>
          <div className="grid min-w-0 gap-1">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
              <span className="text-ui-base font-medium text-fg">{review.name}</span>
              <RatingStars rating={review.rating} size="sm" />
            </div>
            <p className="max-w-prose text-ui-base leading-ui-body text-fg-muted">{review.text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
