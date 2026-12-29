import { Panel } from "../../covers/kit";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "./collapsible";

export function Cover() {
  return (
    <Panel className="w-[284px] px-3 py-2.5">
      <Collapsible defaultOpen>
        <CollapsibleTrigger>Shipping details</CollapsibleTrigger>
        <CollapsiblePanel>
          Parcels leave Antwerp before noon and arrive within two working days.
        </CollapsiblePanel>
      </Collapsible>
    </Panel>
  );
}
