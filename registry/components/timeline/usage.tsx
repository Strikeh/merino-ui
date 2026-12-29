import { Timeline, TimelineItem } from "./timeline";

export function InvoiceHistory() {
  return (
    <Timeline aria-label="Invoice history">
      <TimelineItem tone="success" title="Paid in full" time="Today, 14:20" />
      <TimelineItem title="Invoice sent" time="9 Dec, 16:45" />
    </Timeline>
  );
}
