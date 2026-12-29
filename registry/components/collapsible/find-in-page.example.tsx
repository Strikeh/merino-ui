import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "./collapsible";

export function Example() {
  return (
    <Collapsible className="max-w-sm gap-1">
      <CollapsibleTrigger>Release notes</CollapsibleTrigger>
      <CollapsiblePanel hiddenUntilFound>
        <p className="pt-2">Version 2.4 adds CSV export and fixes the date picker on Safari.</p>
      </CollapsiblePanel>
    </Collapsible>
  );
}
