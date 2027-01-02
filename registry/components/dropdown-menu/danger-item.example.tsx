"use client";

import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./dropdown-menu";

export function Example() {
  const [last, setLast] = useState("Nothing yet");
  return (
    <div className="flex items-center gap-3">
      <DropdownMenu>
        <DropdownMenuTrigger className="inline-flex h-9 items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)">
          Invoice 2041
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem shortcut="Mod E" onClick={() => setLast("Edited")}>
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem disabled>Send reminder</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem tone="danger" onClick={() => setLast("Voided")}>
            Void invoice
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <p className="text-ui-sm text-fg-muted">Last action: {last}</p>
    </div>
  );
}
