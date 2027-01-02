import { DropdownMenuItem } from "../dropdown-menu/dropdown-menu";
import { SplitButton } from "./split-button";

export const coverWidth = 304;
export const drawingPart = '[data-slot="split-button-main"]';

export function Cover() {
  return (
    <div className="flex w-[170px] justify-end self-start pt-10.5">
      <SplitButton
        variant="primary"
        defaultMenuOpen
        menu={
          <>
            <DropdownMenuItem>Publish and notify</DropdownMenuItem>
            <DropdownMenuItem>Schedule for later</DropdownMenuItem>
          </>
        }
      >
        Publish
      </SplitButton>
    </div>
  );
}
