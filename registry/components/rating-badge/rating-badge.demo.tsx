import { RatingBadge } from "./rating-badge";

export function Demo() {
  return (
    <div className="flex flex-wrap items-center gap-x-10 gap-y-8">
      <RatingBadge title="Best design tool" description="2,000+ reviews" size="sm" />
      <RatingBadge title="Best design tool" description="2,000+ reviews" rating={4.5} />
      <RatingBadge title="Best design tool" description="2,000+ reviews" size="lg" />
      <RatingBadge
        title="Best support"
        description="Spring 2026"
        tone="accent"
        laurelTone="accent"
        variant="outline"
      />
      <RatingBadge
        title="Top value"
        description="860 reviews"
        laurelTone="neutral"
        variant="raised"
        render={<a href="#reviews" />}
      />
      <RatingBadge
        title="Easiest setup"
        description="860 reviews"
        rating={3.5}
        laurels={false}
        variant="outline"
      />
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="rating-badge-laurel"][data-tone="accent"]',
  hook: "--merino-track-on",
  property: "color",
  accent: true,
};

export const keyboardPath = [{ press: "Tab", expectFocus: 'a[data-slot="rating-badge"]' }];
