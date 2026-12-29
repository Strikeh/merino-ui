import { Button } from "../button/button";
import {
  EmptyState,
  EmptyStateActions,
  EmptyStateDescription,
  EmptyStateIcon,
  EmptyStateTitle,
} from "./empty-state";

export function Demo() {
  return (
    <div className="grid max-w-2xl gap-6">
      <EmptyState>
        <EmptyStateIcon>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M4 7.5 12 4l8 3.5v9L12 20l-8-3.5v-9Z" strokeLinejoin="round" />
            <path d="m4 7.5 8 3.5 8-3.5M12 11v9" strokeLinejoin="round" />
          </svg>
        </EmptyStateIcon>
        <EmptyStateTitle>No projects yet</EmptyStateTitle>
        <EmptyStateDescription>
          Create a project to start tracking work with your team.
        </EmptyStateDescription>
        <EmptyStateActions>
          <Button variant="primary">New project</Button>
          <Button>Import</Button>
        </EmptyStateActions>
      </EmptyState>
      <EmptyState size="sm" align="start">
        <EmptyStateTitle as="h4">No results for “invoice”</EmptyStateTitle>
        <EmptyStateDescription>Try a shorter search or remove a filter.</EmptyStateDescription>
        <EmptyStateActions>
          <Button size="sm">Clear filters</Button>
        </EmptyStateActions>
      </EmptyState>
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="empty-state"]',
  hook: "--merino-border-strong",
  property: "border-top-color",
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[data-slot="empty-state-actions"] button:focus' },
  { press: "Tab", expectFocus: '[data-slot="empty-state-actions"] button:focus' },
];
