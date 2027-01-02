"use client";

import { useState } from "react";
import {
  EmptyState,
  EmptyStateActions,
  EmptyStateDescription,
  EmptyStateTitle,
} from "./empty-state";

export function Example() {
  const [attempts, setAttempts] = useState(0);
  return (
    <EmptyState size="lg" render={<section aria-label="Payouts" />}>
      <EmptyStateTitle as="h2">Payouts could not be loaded</EmptyStateTitle>
      <EmptyStateDescription>
        The payments service did not answer. Your balance of $4,280.00 is unchanged.
      </EmptyStateDescription>
      <EmptyStateActions>
        <button
          type="button"
          className="inline-flex h-9 items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)"
          onClick={() => setAttempts((n) => n + 1)}
        >
          Try again
        </button>
      </EmptyStateActions>
      <p role="status" className="text-ui-sm text-fg-muted">
        {attempts === 0
          ? "No attempts yet"
          : `Retried ${attempts} time${attempts === 1 ? "" : "s"}`}
      </p>
    </EmptyState>
  );
}
