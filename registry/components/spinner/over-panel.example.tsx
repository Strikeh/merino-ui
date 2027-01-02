"use client";

import { useState } from "react";
import { Spinner } from "./spinner";

const rows = [
  ["Open invoices", "12"],
  ["Overdue", "3"],
  ["Paid this month", "€18,420"],
];

export function Example() {
  const [busy, setBusy] = useState(true);
  return (
    <div className="grid w-full max-w-sm gap-3">
      <div
        aria-busy={busy}
        className="relative overflow-hidden rounded-card border border-hairline bg-surface"
      >
        <dl
          // The old numbers stay mounted under the cover, so the panel keeps its height.
          className="grid gap-3 p-4 text-ui-base text-fg"
          inert={busy}
        >
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4">
              <dt>{label}</dt>
              <dd className="tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        {busy ? (
          <div
            data-cover=""
            className="absolute inset-0 flex items-center justify-center bg-surface"
          >
            <Spinner label="Updating totals" showLabel />
          </div>
        ) : null}
      </div>
      <button
        type="button"
        className="inline-flex h-9 w-fit items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => setBusy((value) => !value)}
      >
        {busy ? "Finish updating" : "Update totals"}
      </button>
    </div>
  );
}
