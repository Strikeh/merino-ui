import { Card } from "../card/card";
import { Meter } from "../meter/meter";
import { RatingStars } from "./rating-stars";

const shares = [
  { stars: 5, share: 68 },
  { stars: 4, share: 21 },
  { stars: 3, share: 7 },
  { stars: 2, share: 3 },
  { stars: 1, share: 1 },
];

export function Example() {
  return (
    <Card
      padding="lg"
      className="w-full max-w-lg gap-6 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="grid justify-items-start gap-2">
        <p className="font-display text-ui-4xl leading-none font-semibold text-fg">4.5</p>
        <RatingStars rating={4.5} precision="exact" />
        <p className="text-ui-sm text-fg-muted">1,204 reviews</p>
      </div>
      <ul className="grid w-full gap-2 sm:max-w-64">
        {shares.map(({ stars, share }) => (
          <li
            key={stars}
            className="grid grid-cols-[0.75rem_1fr_2.25rem] items-center gap-3 text-ui-sm text-fg-muted tabular-nums"
          >
            <span aria-hidden="true">{stars}</span>
            <Meter aria-label={`${stars}-star reviews`} value={share} tone="warning" />
            <span aria-hidden="true" className="text-end">
              {share}%
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
