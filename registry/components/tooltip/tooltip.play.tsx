"use client";

import { Button } from "../button/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  type TooltipSide,
} from "./tooltip";

type Values = Record<string, string | number | boolean>;

/** The one tooltip the settings panel changes. */
export function Play({
  values,
  onChange,
}: {
  values: Values;
  onChange: (prop: string, value: boolean) => void;
}) {
  return (
    <TooltipProvider>
      <Tooltip open={values.open === true} onOpenChange={(open) => onChange("open", open)}>
        <TooltipTrigger render={<Button />}>Save draft</TooltipTrigger>
        <TooltipContent side={values.side as TooltipSide} arrow={values.arrow === true}>
          Save changes
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

export function snippet() {
  return { children: "Save changes" };
}
