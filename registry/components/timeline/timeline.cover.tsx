import { Panel } from "../../covers/kit";
import { Timeline, TimelineItem } from "./timeline";

export const coverWidth = 448;

export function Cover() {
  return (
    <Panel className="w-[264px] py-5">
      <Timeline aria-label="Invoice history">
        <TimelineItem tone="success" title="Paid in full" time="Today, 14:20" />
        <TimelineItem title="Reminder sent" time="19 Dec, 09:00" />
        <TimelineItem title="Invoice sent" time="9 Dec, 16:45" />
      </Timeline>
    </Panel>
  );
}
