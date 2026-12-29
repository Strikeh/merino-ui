import { Timeline, TimelineItem } from "./timeline";

export function Example() {
  return (
    <section className="max-w-md">
      <h3 className="mb-3 text-ui-sm font-(--merino-weight-medium) text-fg">Contract with Bolt</h3>
      <Timeline aria-label="Contract with Bolt">
        <TimelineItem tone="success" title="Signed by Bolt" time="2 Dec 2026" dateTime="2026-12-02">
          Signed by Jonas Peeters, managing director.
        </TimelineItem>
        <TimelineItem title="Sent for signature" time="28 Nov 2026" dateTime="2026-11-28" />
        <TimelineItem title="Draft approved by legal" time="25 Nov 2026" dateTime="2026-11-25" />
      </Timeline>
    </section>
  );
}
