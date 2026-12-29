import { Button } from "../button/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipShortcut,
  TooltipTrigger,
} from "./tooltip";

export function SaveHint() {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger render={<Button />}>Save</TooltipTrigger>
        <TooltipContent>
          Save changes <TooltipShortcut keys="Mod S" />
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
