import { Button } from "../button/button";
import {
  EmptyState,
  EmptyStateActions,
  EmptyStateDescription,
  EmptyStateTitle,
} from "./empty-state";

export function NoProjects() {
  return (
    <EmptyState>
      <EmptyStateTitle>No projects yet</EmptyStateTitle>
      <EmptyStateDescription>
        Create a project to start tracking work with your team.
      </EmptyStateDescription>
      <EmptyStateActions>
        <Button variant="primary">New project</Button>
      </EmptyStateActions>
    </EmptyState>
  );
}
