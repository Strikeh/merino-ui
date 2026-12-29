import { Panel } from "../../covers/kit";
import { RatingStars } from "./rating-stars";

export function Cover() {
  return (
    <Panel className="grid w-[264px] justify-items-center gap-2 p-6">
      <RatingStars rating={3.5} size="lg" showValue />
      <span className="text-ui-sm text-fg-muted">128 reviews</span>
    </Panel>
  );
}
