import { Button } from "../button/button";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "../popover/popover";
import { Select } from "../select/select";
import { Backdrop, BackdropPanel } from "./backdrop";

const evening = new URL("./pictures/evening.webp", import.meta.url).href;

const boats = [
  { value: "canoe", label: "Canoe" },
  { value: "kayak", label: "Kayak" },
  { value: "rowing", label: "Rowing boat" },
];

export function Example() {
  return (
    <Backdrop src={evening} className="max-w-3xl">
      <BackdropPanel>
        <Select label="Boat" options={boats} defaultValue="canoe" />
        <Popover>
          <PopoverTrigger render={<Button />}>Weather on the water</PopoverTrigger>
          <PopoverContent>
            <PopoverTitle>Calm until dusk</PopoverTitle>
            <PopoverDescription>A light wind from the west after seven.</PopoverDescription>
          </PopoverContent>
        </Popover>
      </BackdropPanel>
    </Backdrop>
  );
}
