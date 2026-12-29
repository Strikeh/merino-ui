import { EmptyState, EmptyStateDescription, EmptyStateIcon, EmptyStateTitle } from "./empty-state";

export function Example() {
  return (
    <EmptyState size="sm">
      <EmptyStateIcon>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="m5 12.5 4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </EmptyStateIcon>
      <EmptyStateTitle>You are all caught up</EmptyStateTitle>
      <EmptyStateDescription>
        The 12 review requests from this week are done. New ones appear here.
      </EmptyStateDescription>
    </EmptyState>
  );
}
