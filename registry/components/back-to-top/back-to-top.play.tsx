"use client";

import { useLayoutEffect, useRef } from "react";
import { TooltipProvider } from "../tooltip/tooltip";
import { BackToTop, type BackToTopProps, type BackToTopTone } from "./back-to-top";

const notes = [
  "Invoices export to CSV.",
  "The date picker keeps its month.",
  "Search finds a VAT number.",
  "Reports open on your last period.",
  "The invoice list loads faster.",
  "A dark theme follows the system.",
  "One account can run several companies.",
  "Pin a report to the sidebar.",
  "Shortcuts for repeated actions.",
];

type Values = Record<string, string | number | boolean>;

/** The one button the settings panel changes, in a list scrolled far enough to show it. */
export function Play({ values }: { values: Values }) {
  const scroller = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = scroller.current;
    // Part of the way down, so the ring has something to show.
    if (el) el.scrollTop = (el.scrollHeight - el.clientHeight) * 0.6;
  }, []);
  return (
    <TooltipProvider>
      <div
        ref={scroller}
        role="region"
        aria-label="Release notes"
        // A scrolling region must be reachable by keyboard, so it can scroll without a mouse.
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className="h-60 w-full max-w-72 overflow-y-auto rounded-card border border-hairline bg-surface"
      >
        <ul className="grid gap-4 p-4 text-ui-sm text-fg">
          {notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
        <BackToTop
          target={scroller}
          showAfter={40}
          tone={values.tone as BackToTopTone}
          size={values.size as BackToTopProps["size"]}
          className="sticky right-auto bottom-3 ms-auto me-3 mb-3 flex"
        />
      </div>
    </TooltipProvider>
  );
}
