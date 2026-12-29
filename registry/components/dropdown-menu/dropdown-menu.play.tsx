"use client";

import { Button } from "../button/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  type DropdownMenuAlign,
  type DropdownMenuSide,
} from "./dropdown-menu";

type Values = Record<string, string | number | boolean>;

/** The one menu the settings panel changes. */
export function Play({
  values,
  onChange,
}: {
  values: Values;
  onChange: (prop: string, value: boolean) => void;
}) {
  return (
    <DropdownMenu open={values.open === true} onOpenChange={(open) => onChange("open", open)}>
      <DropdownMenuTrigger render={<Button />}>Project actions</DropdownMenuTrigger>
      <DropdownMenuContent
        side={values.side as DropdownMenuSide}
        align={values.align as DropdownMenuAlign}
      >
        <DropdownMenuItem shortcut="Mod R">Rename</DropdownMenuItem>
        <DropdownMenuItem shortcut="Mod D">Duplicate</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem tone="danger">Delete project</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function snippet() {
  return { children: "…" };
}
