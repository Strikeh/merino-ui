import { Icon } from "../../covers/kit";
import { Button } from "../button/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./dropdown-menu";

export const coverWidth = 320;

export function Cover() {
  return (
    <div className="flex w-[208px] self-start pt-7.5">
      <DropdownMenu defaultOpen>
        <DropdownMenuTrigger render={<Button />}>Project</DropdownMenuTrigger>
        <DropdownMenuContent className="w-[208px]">
          <DropdownMenuItem icon={<Icon name="edit" />}>Rename</DropdownMenuItem>
          <DropdownMenuItem icon={<Icon name="copy" />} shortcut="Mod D">
            Duplicate
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem icon={<Icon name="trash" />} tone="danger">
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
