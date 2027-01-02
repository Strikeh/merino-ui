"use client";

import { useState } from "react";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "./collapsible";

const parts = [
  { id: "delivery", title: "Delivery", text: "Orders placed before noon leave the same day." },
  { id: "returns", title: "Returns", text: "Send anything back within thirty days, unused." },
];

export function Example() {
  const [open, setOpen] = useState<string | null>("delivery");
  // Read while rendering, so the part that closes is marked in the change that opens the other one.
  const [turn, setTurn] = useState({ now: open, before: open });
  if (turn.now !== open) setTurn({ now: open, before: turn.now });
  return (
    <div data-swap-group="" className="flex w-full max-w-md flex-col [--merino-fold-handover:1]">
      {parts.map((part) => (
        <Collapsible
          key={part.id}
          open={open === part.id}
          onOpenChange={(next) => setOpen(next ? part.id : null)}
        >
          <CollapsibleTrigger>{part.title}</CollapsibleTrigger>
          <CollapsiblePanel
            swapGroup="[data-swap-group]"
            data-handover={
              open !== null && open !== part.id && turn.before === part.id ? "" : undefined
            }
          >
            <p className="pb-3">{part.text}</p>
          </CollapsiblePanel>
        </Collapsible>
      ))}
    </div>
  );
}
