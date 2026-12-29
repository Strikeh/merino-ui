"use client";

import { Button, type ButtonVariant } from "../button/button";
import * as Menu from "../dropdown-menu/dropdown-menu";
import { SplitButton, type SplitButtonProps } from "./split-button";

type Values = Record<string, string | number | boolean>;

/** The one button the settings panel changes. */
export function Play({
  values,
  onChange,
}: {
  values: Values;
  onChange: (prop: string, value: boolean) => void;
}) {
  return (
    <SplitButton
      variant={values.variant as SplitButtonProps["variant"]}
      size={values.size as SplitButtonProps["size"]}
      menuOpen={values.menuOpen === true}
      onMenuOpenChange={(open) => onChange("menuOpen", open)}
      menuSide={values.menuSide as Menu.DropdownMenuSide}
      disabled={values.disabled === true}
      menu={
        <>
          <Menu.DropdownMenuItem>Publish and notify</Menu.DropdownMenuItem>
          <Menu.DropdownMenuItem>Schedule</Menu.DropdownMenuItem>
        </>
      }
    >
      Publish
    </SplitButton>
  );
}

/** Each look as a small button of that look. */
export function Sample({ value }: { value: string | number }) {
  return (
    // A drawing, not a target: the touch height would overflow its tile.
    <Button
      variant={value as ButtonVariant}
      size="sm"
      className="h-6 px-1.5 text-ui-xs pointer-coarse:min-h-0"
    >
      Publish
    </Button>
  );
}

export function snippet() {
  return {
    children: "Publish",
    props: ["menu={<DropdownMenuItem>…</DropdownMenuItem>}"],
  };
}
