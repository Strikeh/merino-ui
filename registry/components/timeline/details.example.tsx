import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "../collapsible/collapsible";
import { Timeline, TimelineItem } from "./timeline";

export function Example() {
  return (
    <Timeline aria-label="Import runs" className="max-w-md">
      <TimelineItem tone="danger" title="Import stopped at row 214" time="Today, 08:30">
        <Collapsible defaultOpen>
          <CollapsibleTrigger>Error details</CollapsibleTrigger>
          <CollapsiblePanel>
            Row 214 has no invoice number. Fill it in and run the import again; rows 1 to 213 were
            saved.
          </CollapsiblePanel>
        </Collapsible>
      </TimelineItem>
      <TimelineItem tone="success" title="Imported 180 invoices" time="1 Dec, 08:31">
        <Collapsible>
          <CollapsibleTrigger>What was imported</CollapsibleTrigger>
          <CollapsiblePanel>174 new invoices and 6 updates to existing ones.</CollapsiblePanel>
        </Collapsible>
      </TimelineItem>
    </Timeline>
  );
}
