"use client";

import { useState } from "react";
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "./context-menu";

export function Example() {
  const [grid, setGrid] = useState(true);
  const [rulers, setRulers] = useState(false);
  const [zoom, setZoom] = useState("100");
  return (
    <div className="grid w-80 max-w-full gap-2">
      <ContextMenu>
        <ContextMenuTrigger
          aria-label="Canvas, right click for view options"
          className="grid h-40 place-items-center border border-(--merino-control-edge) bg-surface-sunken text-ui-sm text-fg-muted"
        >
          <span className="flex gap-3">
            <span>Canvas {zoom}%</span>
            {grid ? <span>Grid on</span> : null}
            {rulers ? <span>Rulers on</span> : null}
          </span>
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuGroup>
            <ContextMenuLabel>Show</ContextMenuLabel>
            <ContextMenuCheckboxItem checked={grid} onCheckedChange={setGrid}>
              Grid
            </ContextMenuCheckboxItem>
            <ContextMenuCheckboxItem checked={rulers} onCheckedChange={setRulers}>
              Rulers
            </ContextMenuCheckboxItem>
          </ContextMenuGroup>
          <ContextMenuSeparator />
          <ContextMenuGroup>
            <ContextMenuLabel>Zoom</ContextMenuLabel>
            <ContextMenuRadioGroup value={zoom} onValueChange={setZoom}>
              <ContextMenuRadioItem value="50">50%</ContextMenuRadioItem>
              <ContextMenuRadioItem value="100">100%</ContextMenuRadioItem>
              <ContextMenuRadioItem value="200">200%</ContextMenuRadioItem>
            </ContextMenuRadioGroup>
          </ContextMenuGroup>
        </ContextMenuContent>
      </ContextMenu>
    </div>
  );
}
