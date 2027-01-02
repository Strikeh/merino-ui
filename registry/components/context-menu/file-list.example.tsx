"use client";

import { useState } from "react";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "./context-menu";

const files = ["Quarterly report.pdf", "Brand guidelines.pdf", "Invoice 2041.pdf"];

export function Example() {
  const [last, setLast] = useState("Nothing yet");
  return (
    <div className="grid w-72 gap-2">
      {files.map((file) => (
        <ContextMenu key={file}>
          <ContextMenuTrigger className="rounded-control border border-(--merino-control-edge) bg-fill px-3 py-2 text-ui-base text-fg pointer-coarse:py-3">
            {file}
          </ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuItem shortcut="Mod O" onClick={() => setLast(`Opened ${file}`)}>
              Open
            </ContextMenuItem>
            <ContextMenuItem shortcut="Mod D" onClick={() => setLast(`Duplicated ${file}`)}>
              Duplicate
            </ContextMenuItem>
            <ContextMenuSeparator />
            <ContextMenuItem tone="danger" onClick={() => setLast(`Deleted ${file}`)}>
              Delete file
            </ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
      ))}
      <p className="text-ui-sm text-fg-muted" role="status">
        Last action: {last}
      </p>
    </div>
  );
}
