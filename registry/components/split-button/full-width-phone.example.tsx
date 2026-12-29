"use client";

import * as Menu from "../dropdown-menu/dropdown-menu";
import { SplitButton } from "./split-button";

export function Example() {
  return (
    <div className="w-full max-w-sm">
      <SplitButton
        variant="primary"
        size="lg"
        menuLabel="Other ways to pay"
        className="flex w-full *:data-[slot=split-button-main]:flex-1 sm:inline-flex sm:w-auto"
        onClick={() => undefined}
        menu={
          <>
            <Menu.DropdownMenuItem>Pay by invoice</Menu.DropdownMenuItem>
            <Menu.DropdownMenuItem>Pay in three parts</Menu.DropdownMenuItem>
          </>
        }
      >
        Pay €48.00
      </SplitButton>
    </div>
  );
}
