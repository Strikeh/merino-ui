import { RatingStars, type RatingTone } from "./rating-stars";

const ratings = [0, 0.5, 1, 2.5, 3.5, 4.5, 5];
const tones: RatingTone[] = ["gold", "accent", "neutral"];

export function Demo() {
  return (
    <div className="flex flex-wrap items-start gap-x-14 gap-y-8">
      <div className="grid gap-3">
        {ratings.map((rating) => (
          <RatingStars key={rating} rating={rating} showValue />
        ))}
      </div>
      <div className="grid gap-4">
        <RatingStars rating={3.5} size="sm" showValue />
        <RatingStars rating={3.5} size="md" showValue />
        <RatingStars rating={3.5} size="lg" showValue />
        <RatingStars rating={3.7} size="lg" precision="exact" showValue />
      </div>
      <div className="grid gap-4">
        {tones.map((tone) => (
          <RatingStars key={tone} rating={4.5} tone={tone} />
        ))}
      </div>
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="rating-stars"][data-tone="accent"] [data-slot="rating-stars-fill"]',
  hook: "--merino-track-on",
  property: "color",
  accent: true,
};

export const keyboardPath = [{ press: "Tab", expectHidden: '[data-slot="rating-stars"]:focus' }];
