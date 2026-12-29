import { Banner, BannerAction } from "./banner";

export function Example() {
  return (
    <Banner
      tone="danger"
      closable={false}
      action={<BannerAction href="#billing">Update card</BannerAction>}
    >
      The last payment failed. Invoices stay paused until the card is updated.
    </Banner>
  );
}
