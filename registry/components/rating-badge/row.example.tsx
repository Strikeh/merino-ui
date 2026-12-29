import { RatingBadge } from "./rating-badge";

const awards = [
  { title: "Best support", description: "Spring 2026", rating: 5 },
  { title: "Easiest setup", description: "860 reviews", rating: 4.5 },
  { title: "Top value", description: "2,000+ reviews", rating: 5 },
];

export function Example() {
  return (
    <ul className="flex flex-wrap items-center justify-center gap-x-10 gap-y-6">
      {awards.map((award) => (
        <li key={award.title}>
          <RatingBadge {...award} size="sm" laurelTone="neutral" />
        </li>
      ))}
    </ul>
  );
}
