"use client";

import { useState } from "react";
import { Skeleton, SkeletonText } from "./skeleton";

export function Example() {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className="grid max-w-md gap-4">
      <div
        role="status"
        aria-busy={!loaded}
        aria-label={loaded ? "Profile loaded" : "Loading profile"}
        className="flex items-center gap-3"
      >
        {loaded ? (
          <>
            <div className="flex size-10 items-center justify-center rounded-full bg-surface-active text-ui-sm text-fg">
              AO
            </div>
            <div>
              <p className="text-ui-base font-medium text-fg">Amara Okafor</p>
              <p className="text-ui-sm text-fg-muted">Product designer, Lagos</p>
            </div>
          </>
        ) : (
          <>
            <Skeleton shape="circle" />
            <SkeletonText lines={2} className="w-48" />
          </>
        )}
      </div>
      <button
        type="button"
        className="inline-flex h-9 w-fit items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => setLoaded((value) => !value)}
      >
        {loaded ? "Show placeholder" : "Finish loading"}
      </button>
    </div>
  );
}
