"use client";

import { Beam, BeamPoint } from "./beam";

const tile =
  "rounded-card border border-border bg-surface-raised px-4 py-3 text-ui-base font-medium text-fg shadow-ui-sm";

const tools = ["Calendar", "Mail", "Drive", "Tasks"];

export function Example() {
  return (
    <Beam
      label="The assistant reads your calendar, mail, drive and tasks"
      links={tools.map((tool) => ({ from: tool, to: "Assistant" }))}
      pace="brisk"
      className="w-full max-w-md"
    >
      <div className="grid grid-cols-[auto_auto_auto] items-center justify-between gap-y-12">
        {tools.map((tool, i) => (
          <BeamPoint
            key={tool}
            id={tool}
            label={tool}
            // Two on each side of the assistant, which spans both rows.
            className={`${tile} ${i < 2 ? "col-start-1" : "col-start-3"} ${i % 2 ? "row-start-2" : "row-start-1"}`}
          >
            {tool}
          </BeamPoint>
        ))}
        <BeamPoint
          id="Assistant"
          label="Assistant"
          className={`${tile} col-start-2 row-span-2 row-start-1 py-5`}
        >
          Assistant
        </BeamPoint>
      </div>
    </Beam>
  );
}
