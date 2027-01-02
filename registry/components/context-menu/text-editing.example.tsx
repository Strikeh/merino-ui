"use client";

import { useState } from "react";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "./context-menu";

export function Example() {
  const [clipboard, setClipboard] = useState("");
  const [last, setLast] = useState("Nothing yet");
  const quote = "Ship the calmer settings page before the March release.";
  return (
    <div className="grid w-80 max-w-full gap-2">
      <ContextMenu>
        <ContextMenuTrigger
          aria-label="Meeting note, right click to edit"
          className="rounded-control border border-(--merino-control-edge) bg-fill p-3 text-ui-base leading-ui-body text-fg"
        >
          {quote}
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem
            shortcut="Mod X"
            onClick={() => {
              setClipboard(quote);
              setLast("Cut the note");
            }}
          >
            Cut
          </ContextMenuItem>
          <ContextMenuItem
            shortcut="Mod C"
            onClick={() => {
              setClipboard(quote);
              setLast("Copied the note");
            }}
          >
            Copy
          </ContextMenuItem>
          <ContextMenuItem
            shortcut="Mod V"
            disabled={clipboard === ""}
            onClick={() => setLast("Pasted the note")}
          >
            Paste
          </ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem shortcut="Mod A" onClick={() => setLast("Selected all text")}>
            Select all
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
      <p className="text-ui-sm text-fg-muted" role="status">
        Last action: {last}. Paste stays disabled until something is cut or copied.
      </p>
    </div>
  );
}
