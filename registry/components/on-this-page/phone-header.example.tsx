"use client";

import { useState } from "react";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "../collapsible/collapsible";
import { OnThisPage } from "./on-this-page";

const sections = [
  { id: "guide-before", label: "Before you start" },
  { id: "guide-import", label: "Import your clients" },
  { id: "guide-first", label: "Send a first invoice" },
];

export function Example() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("guide-before");
  return (
    <div className="w-full max-w-xs overflow-hidden rounded-card border border-hairline bg-surface">
      <Collapsible
        open={open}
        onOpenChange={setOpen}
        className="border-b border-hairline px-4 py-2"
      >
        <CollapsibleTrigger className="w-full justify-between">
          {sections.find((section) => section.id === current)?.label}
        </CollapsibleTrigger>
        <CollapsiblePanel>
          {/* A press on an entry closes the list, so the section it opens is in sight. The list is
              remounted on opening: its mark is measured, and a closed panel has no size. */}
          <OnThisPage
            key={String(open)}
            items={sections}
            value={current}
            heading={null}
            onClick={(event) => {
              const link = (event.target as Element).closest("a");
              if (!link) return;
              setCurrent(link.hash.slice(1));
              setOpen(false);
            }}
          />
        </CollapsiblePanel>
      </Collapsible>
      <p className="px-4 py-6 text-ui-sm text-fg-muted">
        On a narrow screen the list folds into the header and shows the current section.
      </p>
    </div>
  );
}
