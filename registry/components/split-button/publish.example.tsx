"use client";

import * as Menu from "../dropdown-menu/dropdown-menu";
import { SplitButton } from "./split-button";

export function Example() {
  return (
    <SplitButton
      variant="primary"
      onClick={() => console.log("publish")}
      menu={
        <>
          <Menu.DropdownMenuItem>Publish and notify</Menu.DropdownMenuItem>
          <Menu.DropdownMenuItem>Schedule</Menu.DropdownMenuItem>
          <Menu.DropdownMenuSeparator />
          <Menu.DropdownMenuItem tone="danger">Delete draft</Menu.DropdownMenuItem>
        </>
      }
    >
      Publish
    </SplitButton>
  );
}
