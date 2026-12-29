import { Banner, BannerAction } from "./banner";

export function Demo() {
  return (
    <div className="grid w-full max-w-3xl gap-4">
      <Banner action={<BannerAction href="#maintenance">Read more</BannerAction>}>
        Planned maintenance on Sunday 3 January from 02:00 to 03:00. Sign-in may be slow.
      </Banner>
      <Banner tone="warning" action={<BannerAction>Choose a plan</BannerAction>}>
        Your trial ends in 3 days.
      </Banner>
      <Banner
        tone="danger"
        closable={false}
        action={<BannerAction href="#billing">Update card</BannerAction>}
      >
        The last payment failed. Invoices stay paused until the card is updated.
      </Banner>
      <Banner tone="success">Your domain invoices.acme.example is verified.</Banner>
      <Banner tone="neutral">Merino now saves drafts every 30 seconds.</Banner>
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="banner"][data-tone="info"]',
  hook: "--merino-info-subtle",
  property: "background-color",
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[data-slot="banner-action"]' },
  { press: "Tab", expectFocus: '[data-slot="banner-close"]' },
  { press: "Enter", expectHidden: '[data-slot="banner"][data-tone="info"]' },
];
