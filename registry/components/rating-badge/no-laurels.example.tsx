import { RatingBadge } from "./rating-badge";

export function Example() {
  return (
    <div className="flex flex-wrap items-center gap-5">
      <RatingBadge
        variant="outline"
        size="sm"
        laurels={false}
        rating={4.5}
        title="4.5 on average"
        description="1,204 reviews"
      />
      <RatingBadge
        variant="outline"
        size="sm"
        laurels={false}
        tone="accent"
        title="Editors' choice"
        description="Spring 2026"
      />
    </div>
  );
}
