"use client";

import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "./dropdown-menu";

export function Example() {
  const [columns, setColumns] = useState({ owner: true, amount: true, due: false });
  return (
    <div className="flex items-center gap-3">
      <DropdownMenu>
        <DropdownMenuTrigger className="inline-flex h-9 items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)">
          Columns
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuLabel>Show columns</DropdownMenuLabel>
          <DropdownMenuCheckboxItem
            checked={columns.owner}
            onCheckedChange={(owner) => setColumns((c) => ({ ...c, owner }))}
          >
            Owner
          </DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem
            checked={columns.amount}
            onCheckedChange={(amount) => setColumns((c) => ({ ...c, amount }))}
          >
            Amount
          </DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem
            checked={columns.due}
            onCheckedChange={(due) => setColumns((c) => ({ ...c, due }))}
          >
            Due date
          </DropdownMenuCheckboxItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <p className="text-ui-sm text-fg-muted">
        {Object.values(columns).filter(Boolean).length} of 3 columns shown
      </p>
    </div>
  );
}
