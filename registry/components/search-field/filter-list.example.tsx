"use client";

import { useState } from "react";
import { SearchField } from "./search-field";

const projects = ["Atlas redesign", "Billing migration", "Customer portal", "Docs overhaul"];

export function Example() {
  const [projectFilter, setProjectFilter] = useState("");
  const shown = projects.filter((name) => name.toLowerCase().includes(projectFilter.toLowerCase()));
  return (
    <div className="grid max-w-sm gap-3">
      <SearchField
        label="Filter projects"
        placeholder="Filter projects"
        value={projectFilter}
        onValueChange={setProjectFilter}
      />
      <ul aria-label="Projects" className="grid gap-1 text-ui-base text-fg">
        {shown.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
      {shown.length === 0 ? <p className="text-ui-sm text-fg-muted">No project matches.</p> : null}
    </div>
  );
}
