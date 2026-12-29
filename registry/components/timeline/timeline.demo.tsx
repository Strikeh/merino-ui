import { Timeline, TimelineItem } from "./timeline";

export function Demo() {
  return (
    <Timeline aria-label="Invoice INV-0142 history" className="max-w-md">
      <TimelineItem tone="accent" title="Payout on its way to your bank" time="Expected 24 Dec" />
      <TimelineItem
        tone="success"
        title="Paid in full"
        time="Today, 14:20"
        dateTime="2026-12-22T14:20"
      />
      <TimelineItem title="Reminder sent" time="19 Dec, 09:00" dateTime="2026-12-19T09:00">
        Acme Studio opened the reminder the same morning.
      </TimelineItem>
      <TimelineItem title="Invoice sent to Acme" time="9 Dec, 16:45" dateTime="2026-12-09T16:45" />
    </Timeline>
  );
}

export const themeProbe = {
  selector: '[data-slot="timeline-time"]',
  hook: "--merino-fg-muted",
  property: "color",
};

export const keyboardPath = [{ press: "Tab", expectHidden: '[data-slot="timeline"] :focus' }];
