"use client";

import { useState } from "react";
import { EmptyState, EmptyStateDescription, EmptyStateTitle } from "../empty-state/empty-state";
import { Skeleton } from "../skeleton/skeleton";
import { List, ListItem } from "./list";

export function Example() {
  const [waiting, setWaiting] = useState(true);
  return (
    <div className="grid w-full max-w-md gap-3">
      {waiting ? (
        <List aria-label="Shared files" aria-busy="true">
          {["w-40", "w-52", "w-32"].map((width) => (
            <ListItem
              key={width}
              media={<Skeleton shape="circle" className="size-9" />}
              title={<Skeleton shape="text" className={`max-w-full ${width}`} />}
              description={<Skeleton shape="text" className="mt-1.5 w-28" />}
            />
          ))}
        </List>
      ) : (
        <EmptyState size="sm" className="rounded-card border border-hairline bg-surface">
          <EmptyStateTitle>No shared files</EmptyStateTitle>
          <EmptyStateDescription>Files a teammate shares with you show here.</EmptyStateDescription>
        </EmptyState>
      )}
      <button
        type="button"
        className="inline-flex h-9 w-fit items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => setWaiting((value) => !value)}
      >
        {waiting ? "Finish loading" : "Load again"}
      </button>
    </div>
  );
}
