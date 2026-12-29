import { Button } from "../button/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipShortcut,
  TooltipTrigger,
} from "./tooltip";

/** `open` starts the first tooltip open, so a snapshot can capture it. */
export function Demo({ open }: { open?: boolean }) {
  return (
    <TooltipProvider>
      <div className="flex min-h-40 flex-wrap items-end gap-3 px-6 pt-14">
        <Tooltip defaultOpen={open === true}>
          <TooltipTrigger render={<Button />}>Save draft</TooltipTrigger>
          <TooltipContent>
            Save changes <TooltipShortcut keys="Mod S" />
          </TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger render={<Button />}>Share</TooltipTrigger>
          <TooltipContent side="bottom" arrow>
            Copy a link for your team
          </TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger render={<Button variant="ghost" />}>Archive</TooltipTrigger>
          <TooltipContent side="right" align="start">
            Hide from the list
          </TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}

export const themeProbe = {
  selector: '[data-slot="tooltip"]',
  hook: "--merino-fg",
  property: "background-color",
  open: true,
};

export const keyboardPath = [
  {
    press: "Tab",
    expectVisible: '[data-slot="tooltip"]',
    expectFocus: '[data-slot="tooltip-trigger"]',
  },
  { press: "Escape", expectHidden: '[data-slot="tooltip"]' },
];
