"use client";

import { useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "./alert";

export function Example() {
  const [visible, setVisible] = useState(true);
  if (!visible) {
    return <p className="text-ui-sm text-fg-muted">The notice was dismissed.</p>;
  }
  return (
    <Alert
      tone="info"
      onDismiss={() => setVisible(false)}
      dismissLabel="Dismiss maintenance notice"
    >
      <AlertTitle>Scheduled maintenance</AlertTitle>
      <AlertDescription>
        The dashboard is read-only on 14 March from 02:00 to 03:00.
      </AlertDescription>
    </Alert>
  );
}
