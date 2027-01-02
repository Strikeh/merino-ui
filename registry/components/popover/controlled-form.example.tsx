"use client";

import { useState } from "react";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "./popover";

export function Example() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("Quarterly revenue");
  return (
    <div className="flex items-center gap-3">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger className="inline-flex h-9 items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)">
          Rename report
        </PopoverTrigger>
        <PopoverContent align="start">
          <PopoverTitle>Rename report</PopoverTitle>
          <PopoverDescription>The new name appears in every shared link.</PopoverDescription>
          <form
            className="grid gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              setOpen(false);
            }}
          >
            <label htmlFor="report-name" className="text-ui-sm text-fg-muted">
              Report name
            </label>
            <input
              id="report-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="h-9 rounded-button border border-(--merino-field-border) bg-(--merino-field-bg) shadow-(--merino-field-shadow) px-3 text-ui-base text-fg pointer-coarse:min-h-(--merino-hit-min)"
            />
            <button
              type="submit"
              className="inline-flex h-9 items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)"
            >
              Save name
            </button>
          </form>
        </PopoverContent>
      </Popover>
      <p className="text-ui-base text-fg">{name}</p>
    </div>
  );
}
