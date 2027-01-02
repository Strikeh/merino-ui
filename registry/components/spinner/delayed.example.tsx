"use client";

import { useState } from "react";
import { Spinner } from "./spinner";

export function Example() {
  const [refreshing, setRefreshing] = useState(false);
  return (
    <div className="grid gap-3">
      <button
        type="button"
        className="inline-flex h-9 w-fit items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => {
          setRefreshing(true);
          setTimeout(() => setRefreshing(false), 1500);
        }}
      >
        Refresh clients
      </button>
      <div className="flex min-h-6 items-center text-ui-sm text-fg-muted">
        {refreshing ? <Spinner label="Refreshing clients" showLabel delay={300} /> : "12 clients"}
      </div>
    </div>
  );
}
