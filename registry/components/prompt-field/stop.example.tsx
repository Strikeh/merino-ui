"use client";

import { useState } from "react";
import { PromptField } from "./prompt-field";

export function Example() {
  const [busy, setBusy] = useState(false);
  return (
    <div className="flex max-w-xl flex-col gap-2">
      <PromptField
        placeholder="Ask, then stop the answer"
        busy={busy}
        onSubmit={() => setBusy(true)}
        onStop={() => setBusy(false)}
      />
      <p className="text-ui-sm text-fg-muted">{busy ? "Answering…" : "Ready."}</p>
    </div>
  );
}
