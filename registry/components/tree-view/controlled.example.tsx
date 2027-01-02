"use client";

import { useState } from "react";
import { TreeItem, TreeView } from "./tree-view";

const names: Record<string, string> = {
  "q4-report": "Q4 report.xlsx",
  "q3-report": "Q3 report.xlsx",
  budget: "Budget 2027.xlsx",
};

export function Example() {
  const [file, setFile] = useState<string | null>("q4-report");
  const [archiveOpen, setArchiveOpen] = useState(false);
  return (
    <div className="flex max-w-sm flex-col gap-3">
      <TreeView aria-label="Finance" value={file} onValueChange={setFile}>
        <TreeItem value="budget" label="Budget 2027.xlsx" />
        <TreeItem value="q4-report" label="Q4 report.xlsx" />
        <TreeItem label="Archive" open={archiveOpen} onOpenChange={setArchiveOpen}>
          <TreeItem value="q3-report" label="Q3 report.xlsx" />
        </TreeItem>
      </TreeView>
      <p className="text-ui-sm text-fg-muted">
        Open: {file ? names[file] : "nothing"}. Archive is {archiveOpen ? "open" : "closed"}.
      </p>
    </div>
  );
}
