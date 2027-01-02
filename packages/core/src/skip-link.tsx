import type { ReactNode } from "react";

export interface SkipLinkProps {
  /** The id of the element to move to. Give that element tabIndex={-1} so it takes focus. */
  to: string;
  children: ReactNode;
}

/**
 * The first stop of a page: unseen until it takes focus, it moves past the brand and the navigation.
 */
export function SkipLink({ to, children }: SkipLinkProps) {
  return (
    <a
      data-slot="skip-link"
      data-cover=""
      href={`#${to}`}
      // Unseen by opacity, not by size or place: a screen reader and the Tab key still find it, and
      // showing it moves nothing else on the page.
      className="pointer-events-none fixed inset-s-3 top-3 z-50 rounded-button border border-border-strong bg-surface-raised px-3 py-2 text-ui-sm font-(--merino-weight-medium) text-fg no-underline opacity-0 focus:pointer-events-auto focus:opacity-100"
    >
      {children}
    </a>
  );
}
