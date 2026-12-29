"use client";

import { useState } from "react";
import { OnThisPage } from "./on-this-page";

export function Example() {
  const [seen, setSeen] = useState("example-intro");
  return (
    <div className="grid gap-3">
      <OnThisPage
        aria-label="Example contents"
        onValueChange={setSeen}
        items={[
          { id: "example-intro", label: "Introduction" },
          { id: "example-steps", label: "Steps" },
        ]}
      />
      <p className="text-ui-sm text-fg-muted" aria-live="polite">
        Section in view: {seen}
      </p>
      <h4 id="example-intro" className="sr-only">
        Introduction
      </h4>
      <h4 id="example-steps" className="sr-only">
        Steps
      </h4>
    </div>
  );
}
