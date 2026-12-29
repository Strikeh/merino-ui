"use client";

import { useState } from "react";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "./collapsible";

export function Example() {
  const [open, setOpen] = useState(true);
  return (
    <div className="grid max-w-sm gap-3">
      <Collapsible open={open} onOpenChange={setOpen}>
        <CollapsibleTrigger>Shipping details</CollapsibleTrigger>
        <CollapsiblePanel>
          <p className="pt-2">Parcels leave the Antwerp warehouse before noon.</p>
        </CollapsiblePanel>
      </Collapsible>
      <p className="text-ui-sm text-fg-muted" aria-live="polite">
        {open ? "Details are showing." : "Details are hidden."}
      </p>
    </div>
  );
}
