"use client";

import { useId, useState } from "react";
import "./fold-open.css";

function Row({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        className="h-8 text-ui-sm font-medium pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => setOpen((value) => !value)}
      >
        {question}
      </button>
      <div id={id} data-merino-fold data-state={open ? "open" : "closed"} inert={!open}>
        <div data-merino-fold-content>
          <p className="text-ui-sm text-fg-muted">{answer}</p>
        </div>
      </div>
    </div>
  );
}

export function Example() {
  return (
    <div className="flex max-w-sm flex-col gap-1">
      <Row question="Can I cancel" answer="Yes, at any time from your account." />
      <Row question="Is there a trial" answer="Every plan starts with fourteen days free." />
    </div>
  );
}
