"use client";

import { useRef, useState } from "react";
import { useIsomorphicLayoutEffect } from "./hooks";

/**
 * A list beside the detail of one of its rows, where a narrow page shows one of the two at a time.
 * CSS decides which fits; `open` only says which one a narrow page shows. Mark the current row with
 * aria-current="true" and give the detail tabIndex={-1}: when one pane replaces the other, focus
 * follows, so it is not left on something that is no longer shown.
 */
export function useListDetail() {
  const [open, setOpen] = useState(false);
  const rowsRef = useRef<HTMLDivElement>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const asked = useRef(false);

  useIsomorphicLayoutEffect(() => {
    if (!asked.current) return;
    asked.current = false;
    // Both panes side by side: what was pressed is still there, so focus stays on it.
    const gone = (pane: HTMLElement | null) => pane?.getClientRects().length === 0;
    if (open && gone(rowsRef.current)) detailRef.current?.focus();
    else if (!open) {
      rowsRef.current?.querySelector<HTMLElement>('[aria-current="true"]')?.focus();
    }
  });

  const show = (next: boolean) => {
    asked.current = true;
    setOpen(next);
  };

  return { open, show, listRef: rowsRef, detailRef };
}
