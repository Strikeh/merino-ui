import { Button } from "../button/button";
import { RatingBadge } from "./rating-badge";

export function Example() {
  return (
    <div className="grid justify-items-center gap-5 text-center">
      <RatingBadge title="Best invoicing app" description="2,000+ reviews" size="sm" />
      <h3 className="max-w-md font-display text-ui-4xl leading-ui-title font-semibold tracking-ui-title text-balance text-fg">
        Send the invoice before the coffee is cold
      </h3>
      <Button variant="primary" size="lg" render={<a href="#start" />}>
        Start for free
      </Button>
    </div>
  );
}
