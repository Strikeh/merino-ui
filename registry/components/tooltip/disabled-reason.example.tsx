import { Button } from "../button/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./tooltip";

export function Example() {
  return (
    <TooltipProvider>
      <div className="flex min-h-24 flex-col items-center justify-end gap-3">
        <Tooltip>
          {/* focusableWhenDisabled keeps the button reachable, so the reason can be read. */}
          <TooltipTrigger render={<Button variant="primary" disabled focusableWhenDisabled />}>
            Send invoice
          </TooltipTrigger>
          <TooltipContent>Add a client email first</TooltipContent>
        </Tooltip>
        <p className="text-ui-sm text-fg-muted">The client has no email address yet.</p>
      </div>
    </TooltipProvider>
  );
}
