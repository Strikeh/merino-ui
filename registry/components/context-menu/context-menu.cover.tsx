"use client";

import { useEffect, useRef } from "react";
import { Icon, Lines } from "../../covers/kit";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "./context-menu";

export const coverWidth = 384;
export const drawingPart = '[data-slot="context-menu-item"]';

export function Cover() {
  const area = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = area.current?.getBoundingClientRect();
    if (!box) return;
    area.current?.dispatchEvent(
      new MouseEvent("contextmenu", {
        bubbles: true,
        cancelable: true,
        clientX: box.left + 92,
        clientY: box.top + 18,
      }),
    );
  }, []);
  return (
    <ContextMenu>
      <ContextMenuTrigger
        ref={area}
        className="h-[160px] w-[300px] rounded-[14px] border border-hairline bg-surface p-5"
      >
        <Lines widths={["100%", "90%", "96%", "72%", "88%"]} />
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem icon={<Icon name="edit" />} shortcut="Mod R">
          Rename
        </ContextMenuItem>
        <ContextMenuItem icon={<Icon name="copy" />} shortcut="Mod D">
          Duplicate
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem icon={<Icon name="trash" />} tone="danger">
          Delete file
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
