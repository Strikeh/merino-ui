import { useState } from "react";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "./hover-card";

/** `open` starts the first card open, so a snapshot can capture it. */
export function Demo({ open }: { open?: boolean }) {
  const [opened, setOpened] = useState(0);
  return (
    <div className="flex min-h-64 flex-col items-start gap-3">
      <p className="max-w-sm text-ui-base leading-ui-body text-fg">
        The redesign was reviewed by{" "}
        <HoverCard
          defaultOpen={open === true}
          onOpenChange={(next) => next && setOpened((n) => n + 1)}
        >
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
        and{" "}
        <HoverCard>
          <HoverCardTrigger
            href="#tomas-brandt"
            className="rounded-xs font-(--merino-weight-medium) underline underline-offset-2"
          >
            Tomas Brandt
          </HoverCardTrigger>
          <HoverCardContent size="sm" side="right" align="start">
            <p className="font-(--merino-weight-medium)">Tomas Brandt</p>
            <p className="text-ui-sm text-fg-muted">Front-end engineer</p>
          </HoverCardContent>
        </HoverCard>
        .
      </p>
      <span className="text-ui-sm text-fg-muted" aria-live="polite">
        Cards opened {opened} times
      </span>
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="hover-card"]',
  hook: "--merino-dialog-shadow",
  property: "box-shadow",
  open: true,
};

export const keyboardPath = [
  {
    press: "Tab",
    expectVisible: '[data-slot="hover-card"]',
    expectFocus: '[data-slot="hover-card-trigger"]',
  },
  { press: "Escape", expectHidden: '[data-slot="hover-card"]' },
];
