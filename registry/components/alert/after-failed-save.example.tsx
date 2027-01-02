"use client";

import { useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "./alert";

export function Example() {
  const [failed, setFailed] = useState(false);
  return (
    <div className="grid max-w-xl gap-3">
      {failed ? (
        <Alert tone="danger" onDismiss={() => setFailed(false)} dismissLabel="Dismiss save error">
          <AlertTitle>Your draft was not saved</AlertTitle>
          <AlertDescription>
            The connection dropped. Your text is still here; save again in a moment.
          </AlertDescription>
        </Alert>
      ) : null}
      <button
        type="button"
        onClick={() => setFailed(true)}
        className="inline-flex h-(--merino-control-h-md) w-fit cursor-pointer items-center rounded-button border border-(--merino-control-edge) bg-fill px-(--merino-control-px-md) text-ui-base font-medium text-fg shadow-(--merino-button-shadow) outline-none hover:bg-fill-hover focus-visible:shadow-(--merino-focus-ring) pointer-coarse:min-h-(--merino-hit-min)"
      >
        Save draft
      </button>
    </div>
  );
}
