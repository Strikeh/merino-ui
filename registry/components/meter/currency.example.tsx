import { Meter } from "./meter";

export function Example() {
  return (
    <div className="w-full max-w-md">
      <Meter
        label="Travel budget"
        value={3240}
        max={5000}
        showValue
        format={{ style: "currency", currency: "EUR", maximumFractionDigits: 0 }}
        locale="en-GB"
      />
      <p className="mt-2 text-ui-sm text-fg-muted">€1,760 left until the end of March.</p>
    </div>
  );
}
