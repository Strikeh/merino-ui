"use client";

import { useEffect, useRef, useState } from "react";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
  type ContextMenuTone,
} from "./context-menu";

type Values = Record<string, string | number | boolean>;

/** The one menu the settings panel changes. */
export function Play({
  values,
  onChange,
}: {
  values: Values;
  onChange: (prop: string, value: boolean) => void;
}) {
  const open = values.open === true;
  const area = useRef<HTMLDivElement>(null);
  // The menu takes its place from the right click that opened it, so none opens before one.
  const [placed, setPlaced] = useState(false);

  useEffect(() => {
    const trigger = area.current;
    if (!open || placed || !trigger) return;
    const { left, top, width, height } = trigger.getBoundingClientRect();
    trigger.dispatchEvent(
      new MouseEvent("contextmenu", {
        bubbles: true,
        cancelable: true,
        clientX: left + width / 2,
        // Below the hint, so the menu does not cover it.
        clientY: top + height - 24,
      }),
    );
  }, [open, placed]);

  return (
    <ContextMenu
      open={open && placed}
      onOpenChange={(next) => {
        setPlaced(next);
        onChange("open", next);
      }}
    >
      <ContextMenuTrigger
        ref={area}
        aria-label="Quarterly report, right click for actions"
        className="flex h-32 w-64 max-w-full items-center justify-center rounded-control border border-dashed border-border-strong bg-surface p-4 text-ui-base text-fg-muted"
      >
        Right click here
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem>Open</ContextMenuItem>
        <ContextMenuItem>Rename</ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem tone={values.tone as ContextMenuTone}>Delete file</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}

export function snippet() {
  return { within: { ContextMenuItem: "ContextMenuContent" }, children: "Delete file" };
}
