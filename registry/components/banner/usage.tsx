import { Banner, BannerAction } from "./banner";

export function MaintenanceBanner() {
  return (
    <Banner action={<BannerAction href="/status">Read more</BannerAction>}>
      Planned maintenance on Sunday 3 January from 02:00 to 03:00. Sign-in may be slow.
    </Banner>
  );
}
