"use client";

import { Button } from "../button/button";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
  type PopoverSide,
  type PopoverSize,
} from "./popover";

type Values = Record<string, string | number | boolean>;

/** Opening from the panel leaves focus on the control that did it. */
const unlessFromThePanel = (interaction: string) => interaction !== "";

/** The trigger moves off centre for a side, since a card beside a centred one has no room. */
const roomFor: Record<string, string> = { left: "self-end", right: "self-start" };

/** The one popover the settings panel changes. */
export function Play({
  values,
  onChange,
}: {
  values: Values;
  onChange: (prop: string, value: boolean) => void;
}) {
  const side = values.side as PopoverSide;
  return (
    <div className={roomFor[side]}>
      <Popover open={values.open === true} onOpenChange={(open) => onChange("open", open)}>
        <PopoverTrigger render={<Button />}>Share report</PopoverTrigger>
        <PopoverContent
          side={side}
          size={values.size as PopoverSize}
          arrow={values.arrow === true}
          initialFocus={unlessFromThePanel}
          finalFocus={unlessFromThePanel}
        >
          <PopoverTitle>Share this report</PopoverTitle>
          <PopoverDescription>Anyone on your team with the link can view it.</PopoverDescription>
          <div className="mt-1 flex justify-end">
            <PopoverClose render={<Button size="sm" variant="primary" />}>Copy link</PopoverClose>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}

export function snippet() {
  return { children: "…" };
}
