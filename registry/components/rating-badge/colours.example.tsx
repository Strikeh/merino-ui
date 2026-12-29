import { RatingBadge, type RatingBadgeProps } from "./rating-badge";

const colours: Pick<RatingBadgeProps, "tone" | "laurelTone">[] = [
  { tone: "gold", laurelTone: "gold" },
  { tone: "gold", laurelTone: "neutral" },
  { tone: "accent", laurelTone: "accent" },
];

export function Example() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-6">
      {colours.map((colour) => (
        <RatingBadge
          key={`${colour.tone} ${colour.laurelTone}`}
          {...colour}
          title="Best design tool"
          description="2,000+ reviews"
        />
      ))}
    </div>
  );
}
