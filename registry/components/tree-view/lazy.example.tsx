"use client";

import { useState } from "react";
import { Spinner } from "../spinner/spinner";
import { TreeItem, TreeView } from "./tree-view";

export function Example() {
  const [files, setFiles] = useState<string[] | null>(null);
  return (
    <TreeView aria-label="Archive" className="max-w-xs">
      <TreeItem
        label="2025 invoices"
        // The first opening asks for the folder's contents; a timer stands in for your request.
        onOpenChange={(open) => {
          if (open && files === null) {
            setTimeout(() => setFiles(["INV-0871.pdf", "INV-0872.pdf", "INV-0873.pdf"]), 1200);
          }
        }}
      >
        {files === null ? (
          <TreeItem label={<Spinner size="sm" label="Loading files" showLabel />} />
        ) : (
          files.map((file) => <TreeItem key={file} value={file} label={file} />)
        )}
      </TreeItem>
    </TreeView>
  );
}
