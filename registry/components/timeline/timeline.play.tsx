"use client";

import { Timeline, TimelineItem, type TimelineTone } from "./timeline";

type Values = Record<string, string | number | boolean>;

const TITLE = "Paid in full";

/** The one history the settings panel changes: the tone colours its newest entry. */
export function Play({ values }: { values: Values }) {
  return (
    <Timeline aria-label="Invoice INV-0142 history" className="w-full max-w-xs">
      <TimelineItem tone={values.tone as TimelineTone} title={TITLE} time="Today, 14:20" />
      <TimelineItem title="Reminder sent" time="19 Dec, 09:00" />
      <TimelineItem title="Invoice sent to Acme" time="9 Dec, 16:45" />
    </Timeline>
  );
}

export function snippet() {
  return { children: "…", partProps: { TimelineItem: [`title="${TITLE}"`] } };
}
