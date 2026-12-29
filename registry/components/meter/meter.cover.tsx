import { Panel } from "../../covers/kit";
import { Meter } from "./meter";

export function Cover() {
  return (
    <Panel className="w-[284px]">
      <Meter
        label="Storage"
        valueText="6.8 of 10 GB"
        max={10}
        segments={[
          { label: "Photos", value: 3.6, tone: "accent" },
          { label: "Files", value: 2.1, tone: "info" },
          { label: "Mail", value: 1.1, tone: "warning" },
        ]}
      />
    </Panel>
  );
}
