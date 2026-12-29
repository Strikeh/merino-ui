import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "./collapsible";

export function AdvancedOptions() {
  return (
    <Collapsible>
      <CollapsibleTrigger>Advanced options</CollapsibleTrigger>
      <CollapsiblePanel>Retry failed uploads up to three times before giving up.</CollapsiblePanel>
    </Collapsible>
  );
}
