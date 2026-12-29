import { useState } from "react";
import { Button } from "../button/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "./dropdown-menu";

/** `open` starts the first menu open, so a snapshot can capture it. */
export function Demo({ open }: { open?: boolean }) {
  const [sort, setSort] = useState("recent");
  const [pinned, setPinned] = useState(true);
  const [action, setAction] = useState("none");
  return (
    <div className="flex min-h-80 flex-wrap items-start gap-3">
      <DropdownMenu defaultOpen={open === true}>
        <DropdownMenuTrigger render={<Button />}>Project actions</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuGroup>
            <DropdownMenuLabel>Project</DropdownMenuLabel>
            <DropdownMenuItem shortcut="Mod R" onClick={() => setAction("rename")}>
              Rename
            </DropdownMenuItem>
            <DropdownMenuItem shortcut="Mod D" onClick={() => setAction("duplicate")}>
              Duplicate
            </DropdownMenuItem>
            <DropdownMenuItem disabled>Archive</DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuCheckboxItem checked={pinned} onCheckedChange={setPinned}>
            Pin to sidebar
          </DropdownMenuCheckboxItem>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>Sort by</DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
                <DropdownMenuRadioItem value="recent">Most recent</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="name">Name</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuSeparator />
          <DropdownMenuItem tone="danger" onClick={() => setAction("delete")}>
            Delete project
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button />}>View</DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem>Compact</DropdownMenuItem>
          <DropdownMenuItem>Comfortable</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <span className="text-ui-sm text-fg-muted" aria-live="polite">
        Last action: {action}
      </span>
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="dropdown-menu"]',
  hook: "--merino-dialog-shadow",
  property: "box-shadow",
  open: true,
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[data-slot="dropdown-menu-trigger"]' },
  { press: "Enter", expectVisible: '[data-slot="dropdown-menu"]' },
  { press: "ArrowDown", expectFocus: '[data-slot="dropdown-menu-item"]:focus' },
  { press: "ArrowDown", expectFocus: '[data-slot="dropdown-menu-item"]:focus' },
  {
    press: "Escape",
    expectHidden: '[data-slot="dropdown-menu"]',
    expectFocus: '[data-slot="dropdown-menu-trigger"]',
  },
];
