import { useState } from "react";
import { Button } from "../button/button";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "./popover";

/** `open` starts the first popover open, so a snapshot can capture it. */
export function Demo({ open }: { open?: boolean }) {
  const [shared, setShared] = useState(0);
  return (
    <div className="flex min-h-64 flex-wrap items-start gap-3">
      <Popover defaultOpen={open === true}>
        <PopoverTrigger render={<Button />}>Share report</PopoverTrigger>
        <PopoverContent align="start" arrow>
          <PopoverTitle>Share this report</PopoverTitle>
          <PopoverDescription>
            Anyone on your team with the link can view it. They cannot edit.
          </PopoverDescription>
          <div className="mt-1 flex justify-end gap-(--merino-gap-inline)">
            <PopoverClose render={<Button size="sm" />}>Cancel</PopoverClose>
            <PopoverClose
              render={<Button size="sm" variant="primary" />}
              onClick={() => setShared((n) => n + 1)}
            >
              Copy link
            </PopoverClose>
          </div>
        </PopoverContent>
      </Popover>
      <Popover>
        <PopoverTrigger render={<Button />}>Filters</PopoverTrigger>
        <PopoverContent size="sm" side="right" align="start">
          <PopoverTitle>Filters</PopoverTitle>
          <PopoverDescription>Show only items changed this week.</PopoverDescription>
        </PopoverContent>
      </Popover>
      <span className="text-ui-sm text-fg-muted" aria-live="polite">
        Copied {shared} times
      </span>
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="popover"]',
  hook: "--merino-dialog-shadow",
  property: "box-shadow",
  open: true,
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[data-slot="popover-trigger"]' },
  { press: "Enter", expectVisible: '[data-slot="popover"]' },
  { press: "Tab", expectFocus: '[data-slot="popover"] :focus' },
  {
    press: "Escape",
    expectHidden: '[data-slot="popover"]',
    expectFocus: '[data-slot="popover-trigger"]',
  },
];
