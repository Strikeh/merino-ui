import { Icon } from "../../covers/kit";
import { Button } from "../button/button";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "./popover";

export function Cover() {
  return (
    <div className="self-start pt-8.5">
      <Popover defaultOpen>
        <PopoverTrigger render={<Button />}>
          <Icon name="share" />
          Share
        </PopoverTrigger>
        <PopoverContent className="w-[264px]">
          <PopoverTitle>Share this report</PopoverTitle>
          <PopoverDescription>Your team can open the link.</PopoverDescription>
          <PopoverClose render={<Button size="sm" />}>Done</PopoverClose>
        </PopoverContent>
      </Popover>
    </div>
  );
}
