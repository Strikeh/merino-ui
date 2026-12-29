import { RatingStars } from "./rating-stars";

export function Example() {
  return (
    <div className="grid justify-items-start gap-4">
      <RatingStars
        rating={3.5}
        showValue
        locale="nl"
        lang="nl"
        label="Beoordeeld met 3,5 van de 5 sterren"
      />
      {/* On a right-to-left page the stars fill from the right. */}
      <div dir="rtl" lang="ar">
        <RatingStars rating={3.5} showValue label="التقييم 3.5 من 5" />
      </div>
    </div>
  );
}
