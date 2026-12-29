"use client";

import { useState } from "react";
import { EmptyState, EmptyStateDescription, EmptyStateTitle } from "./empty-state";

const invoices = [
  "Invoice 2041 - Harbor Cafe",
  "Invoice 2042 - Nordic Tiles",
  "Invoice 2043 - Vega Studio",
];

export function Example() {
  const [query, setQuery] = useState("");
  const matches = invoices.filter((name) =>
    name.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <div className="grid max-w-md gap-3">
      <label htmlFor="invoice-search" className="text-ui-sm text-fg-muted">
        Search invoices
      </label>
      <input
        id="invoice-search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Try a customer name"
        className="h-9 rounded-button border border-(--merino-control-edge) bg-(--merino-field-bg) shadow-(--merino-field-shadow) px-3 text-ui-base text-fg pointer-coarse:min-h-(--merino-hit-min)"
      />
      {matches.length > 0 ? (
        <ul className="grid gap-1 text-ui-base text-fg">
          {matches.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      ) : (
        <EmptyState size="sm" align="start">
          <EmptyStateTitle as="h4">No invoice matches “{query}”</EmptyStateTitle>
          <EmptyStateDescription>
            Check the spelling or search by invoice number.
          </EmptyStateDescription>
        </EmptyState>
      )}
    </div>
  );
}
