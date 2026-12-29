"use client";

import { TreeItem, TreeView } from "./tree-view";

export function Documents({ onOpen }: { onOpen: (id: string) => void }) {
  return (
    <TreeView aria-label="Documents" onValueChange={onOpen}>
      <TreeItem label="Clients" defaultOpen>
        <TreeItem value="inv-0142" label="INV-0142.pdf" />
        <TreeItem value="inv-0139" label="INV-0139.pdf" />
      </TreeItem>
    </TreeView>
  );
}
