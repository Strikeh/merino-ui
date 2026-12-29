"use client";

import * as Menu from "../dropdown-menu/dropdown-menu";
import { SplitButton } from "./split-button";

export function Example() {
  return (
    <SplitButton
      menuLabel="Other formats"
      onClick={() => void navigator.clipboard.writeText("# Release notes")}
      menu={
        <>
          <Menu.DropdownMenuItem>Copy as HTML</Menu.DropdownMenuItem>
          <Menu.DropdownMenuItem>Copy as plain text</Menu.DropdownMenuItem>
        </>
      }
    >
      Copy as Markdown
    </SplitButton>
  );
}
