"use client";

import { HoverCard, HoverCardContent, HoverCardTrigger } from "./hover-card";

export function Example() {
  return (
    <p className="max-w-sm text-ui-base leading-ui-body text-fg">
      The export bug is tracked in{" "}
      <HoverCard>
        <HoverCardTrigger
          href="#issue-2041"
          className="rounded-xs font-code text-ui-sm text-accent-text underline decoration-accent-border underline-offset-2"
        >
          #2041
        </HoverCardTrigger>
        <HoverCardContent align="start" size="lg">
          <p className="font-code text-ui-xs text-fg-muted">harbour/web #2041</p>
          <p className="font-(--merino-weight-medium)">CSV export drops rows after 10,000</p>
          <p className="flex items-center gap-2 text-ui-sm text-fg-muted">
            <span
              aria-hidden="true"
              className="size-2 shrink-0 rounded-full bg-(--merino-warning-mark,var(--merino-warning))"
            />
            In progress, assigned to Tomas Brandt. Updated 2 hours ago.
          </p>
        </HoverCardContent>
      </HoverCard>
      ; the fix ships with the next release.
    </p>
  );
}
