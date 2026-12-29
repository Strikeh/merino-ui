"use client";

import { useState } from "react";
import { SearchField } from "../search-field/search-field";
import { Toolbar, ToolbarButton, ToolbarToggle } from "./toolbar";

const files = [
  { name: "Brand guide", shared: true },
  { name: "Budget 2027", shared: false },
  { name: "Launch plan", shared: true },
];

export function Example() {
  const [filter, setFilter] = useState("");
  const [sharedOnly, setSharedOnly] = useState(false);
  const shown = files.filter(
    (file) =>
      file.name.toLowerCase().includes(filter.toLowerCase()) && (!sharedOnly || file.shared),
  );
  return (
    <div className="w-full grid max-w-md gap-3">
      {/* The search sits beside the toolbar, so the arrow keys stay with its text. */}
      <div className="flex flex-wrap items-center gap-2">
        <SearchField
          size="sm"
          label="Search files"
          placeholder="Search files"
          value={filter}
          onValueChange={setFilter}
          className="min-w-40 flex-1"
        />
        <Toolbar aria-label="File actions">
          <ToolbarToggle pressed={sharedOnly} onPressedChange={setSharedOnly}>
            Shared
          </ToolbarToggle>
          <ToolbarButton>New file</ToolbarButton>
        </Toolbar>
      </div>
      <ul aria-label="Files" className="grid gap-1 text-ui-base text-fg">
        {shown.map((file) => (
          <li key={file.name}>{file.name}</li>
        ))}
      </ul>
      {shown.length === 0 ? <p className="text-ui-sm text-fg-muted">No file matches.</p> : null}
    </div>
  );
}
