"use client";

import { HoverCard, HoverCardContent, HoverCardTrigger } from "./hover-card";

export function Example() {
  return (
    <p className="max-w-sm text-ui-base leading-ui-body text-fg">
      The redesign was reviewed by{" "}
      <HoverCard>
        <HoverCardTrigger
          href="#mara-lindqvist"
          className="rounded-xs font-(--merino-weight-medium) underline underline-offset-2"
        >
          Mara Lindqvist
        </HoverCardTrigger>
        <HoverCardContent arrow>
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="grid size-10 place-items-center rounded-full bg-accent-subtle text-ui-sm font-(--merino-weight-medium) text-accent-text"
            >
              ML
            </span>
            <div>
              <p className="font-(--merino-weight-medium)">Mara Lindqvist</p>
              <p className="text-ui-sm text-fg-muted">Design lead</p>
            </div>
          </div>
          <p className="text-ui-sm text-fg-muted">
            Owns the Harbour redesign. Based in Ghent, replies within a day.
          </p>
        </HoverCardContent>
      </HoverCard>{" "}
      before it shipped.
    </p>
  );
}
