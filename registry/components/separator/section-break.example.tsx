import { Separator } from "./separator";

export function Example() {
  return (
    <article className="grid max-w-sm gap-3 text-ui-base text-fg">
      <h3 className="font-(--merino-weight-medium)">Order 4821</h3>
      <p className="text-fg-muted">Two roasts, one grinder. Delivered on 12 March.</p>
      <Separator />
      <h3 className="font-(--merino-weight-medium)">Billing</h3>
      <p className="text-fg-muted">Paid by card ending in 4242.</p>
    </article>
  );
}
