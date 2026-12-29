import { Icon } from "../../covers/kit";
import { Button } from "../button/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipShortcut,
  TooltipTrigger,
} from "./tooltip";

export const coverWidth = 248;

export function Cover() {
  return (
    <TooltipProvider>
      <div className="pt-9">
        <Tooltip defaultOpen>
          <TooltipTrigger render={<Button variant="primary" />}>
            <Icon name="check" />
            Save
          </TooltipTrigger>
          <TooltipContent side="top">
            Save changes <TooltipShortcut keys="Mod S" />
          </TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}
