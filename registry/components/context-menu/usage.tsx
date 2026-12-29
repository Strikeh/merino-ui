import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "./context-menu";

export function FileRow() {
  return (
    <ContextMenu>
      <ContextMenuTrigger className="rounded-control border border-border px-3 py-2">
        Quarterly report.pdf
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem shortcut="Mod O">Open</ContextMenuItem>
        <ContextMenuItem shortcut="Mod D">Duplicate</ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem tone="danger">Delete file</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
