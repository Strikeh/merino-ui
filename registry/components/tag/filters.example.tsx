"use client";

import { useState } from "react";
import { Tag } from "./tag";

const all = ["Status: overdue", "Client: Acme Studio", "Amount over €1,000"];

export function Example() {
  const [filters, setFilters] = useState(all);
  return (
    <div className="flex flex-col gap-3">
      <ul aria-label="Active filters" className="flex flex-wrap gap-2">
        {filters.map((filter) => (
          <li key={filter}>
            <Tag
              size="sm"
              onRemove={() => setFilters((current) => current.filter((f) => f !== filter))}
            >
              {filter}
            </Tag>
          </li>
        ))}
      </ul>
      {filters.length === 0 ? (
        <button
          type="button"
          className="w-fit text-ui-sm text-accent-text underline underline-offset-4 pointer-coarse:min-h-(--merino-hit-min)"
          onClick={() => setFilters(all)}
        >
          Show the filters again
        </button>
      ) : null}
    </div>
  );
}
