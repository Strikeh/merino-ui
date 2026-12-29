import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "./collapsible";

export function Example() {
  return (
    <Collapsible className="max-w-sm gap-1">
      <CollapsibleTrigger>More filters</CollapsibleTrigger>
      <CollapsiblePanel>
        <fieldset className="grid gap-2 pt-2 text-ui-sm">
          <legend className="sr-only">Extra filters</legend>
          <label className="flex items-center gap-2 pointer-coarse:min-h-(--merino-hit-min)">
            <input type="checkbox" /> Only unpaid invoices
          </label>
          <label className="flex items-center gap-2 pointer-coarse:min-h-(--merino-hit-min)">
            <input type="checkbox" /> Only invoices above 500 euros
          </label>
        </fieldset>
      </CollapsiblePanel>
    </Collapsible>
  );
}
