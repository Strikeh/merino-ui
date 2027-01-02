"use client";

import { HoverCard, HoverCardContent, HoverCardTrigger } from "./hover-card";

export function Example() {
  return (
    <p className="max-w-sm text-ui-base leading-ui-body text-fg">
      Read the{" "}
      <HoverCard>
        <HoverCardTrigger
          href="#release-notes"
          delay={200}
          closeDelay={100}
          className="rounded-xs underline underline-offset-2"
        >
          release notes
        </HoverCardTrigger>
        <HoverCardContent side="top" size="lg">
          <p className="font-(--merino-weight-medium)">Release notes for version 2.4</p>
          <p className="text-ui-sm text-fg-muted">
            Faster exports, a calmer settings page and 14 fixes. The card opens after 200 ms here
            instead of the default 600 ms.
          </p>
        </HoverCardContent>
      </HoverCard>{" "}
      for what changed.
    </p>
  );
}
