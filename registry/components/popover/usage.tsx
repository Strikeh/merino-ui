import { Button } from "../button/button";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "./popover";

export function ShareLink() {
  return (
    <Popover>
      <PopoverTrigger render={<Button />}>Share</PopoverTrigger>
      <PopoverContent align="start">
        <PopoverTitle>Share this report</PopoverTitle>
        <PopoverDescription>Anyone on your team with the link can view it.</PopoverDescription>
        <PopoverClose render={<Button size="sm" />}>Done</PopoverClose>
      </PopoverContent>
    </Popover>
  );
}
