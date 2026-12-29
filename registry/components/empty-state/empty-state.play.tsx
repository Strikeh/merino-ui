"use client";

import { Button } from "../button/button";
import {
  EmptyState,
  EmptyStateActions,
  EmptyStateDescription,
  EmptyStateTitle,
  type EmptyStateAlign,
  type EmptyStateSize,
} from "./empty-state";

type Values = Record<string, string | number | boolean>;

/** The one empty state the settings panel changes. */
export function Play({ values }: { values: Values }) {
  return (
    <EmptyState
      size={values.size as EmptyStateSize}
      align={values.align as EmptyStateAlign}
      className="w-full max-w-md"
    >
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

export function snippet() {
  return { children: "…" };
}
