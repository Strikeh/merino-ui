import { ScrollArea } from "./scroll-area";

export function Example() {
  return (
    <ScrollArea
      fade={false}
      aria-label="Terms"
      className="h-32 w-72 rounded-card border border-border bg-surface-sunken"
    >
      <p className="p-3 text-ui-sm leading-ui-body text-fg-muted">
        Cancel at any time before the renewal date. Refunds for the current period are issued within
        five working days. Seats added mid-period are prorated to the renewal date. Data stays
        available for thirty days after cancellation and can be exported from the settings page at
        any point in that period.
      </p>
    </ScrollArea>
  );
}
