import { Timeline, TimelineItem } from "./timeline";

export function Example() {
  return (
    <Timeline aria-label="Releases" className="max-w-md">
      <TimelineItem tone="accent" title="Rolling out 2.4.0" time="Started 3 minutes ago">
        Half of the workspaces have the new version.
      </TimelineItem>
      <TimelineItem tone="danger" title="2.3.2 rolled back" time="Yesterday, 18:05">
        Exports timed out for large workspaces.
      </TimelineItem>
      <TimelineItem tone="warning" title="2.3.2 paused at 10%" time="Yesterday, 17:40" />
      <TimelineItem tone="success" title="2.3.1 released" time="16 Dec, 10:12" />
    </Timeline>
  );
}
