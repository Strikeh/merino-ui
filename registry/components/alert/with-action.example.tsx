"use client";

import { useState } from "react";
import { Alert, AlertActions, AlertDescription, AlertTitle } from "./alert";

const action =
  "inline-flex h-(--merino-control-h-sm) cursor-pointer items-center rounded-button px-(--merino-control-px-sm) text-ui-sm font-medium outline-none transition-colors duration-(--merino-dur-fast) ease-(--merino-ease-standard) focus-visible:shadow-(--merino-focus-ring) pointer-coarse:min-h-(--merino-hit-min)";

export function Example() {
  const [snoozed, setSnoozed] = useState(false);
  if (snoozed) {
    return <p className="text-ui-sm text-fg-muted">We will remind you again in 7 days.</p>;
  }
  return (
    <Alert tone="warning" className="max-w-xl">
      <AlertTitle>Your card expires on 31 January</AlertTitle>
      <AlertDescription>
        Update it before then so the Team plan renews without a break.
      </AlertDescription>
      <AlertActions>
        <a
          href="#billing"
          className={`${action} border border-(--merino-control-edge) bg-fill text-fg shadow-(--merino-button-shadow) hover:bg-fill-hover`}
        >
          Update card
        </a>
        <button
          type="button"
          onClick={() => setSnoozed(true)}
          className={`${action} text-current hover:bg-current/10`}
        >
          Remind me later
        </button>
      </AlertActions>
    </Alert>
  );
}
