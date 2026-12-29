import { RatingBadge } from "./rating-badge";

export function Example() {
  return (
    <div dir="rtl" lang="ar">
      <RatingBadge
        rating={4.5}
        ratingLabel="التقييم 4.5 من 5"
        title="أفضل أداة تصميم"
        description="أكثر من 2,000 تقييم"
      />
    </div>
  );
}
