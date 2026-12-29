import { EmptyState, EmptyStateDescription, EmptyStateTitle } from "./empty-state";

export function Example() {
  return (
    <div className="grid w-full max-w-xl gap-3">
      <EmptyState size="sm" align="start">
        <EmptyStateTitle as="h4">Small, aligned to the start</EmptyStateTitle>
        <EmptyStateDescription>For a panel or a list inside a page.</EmptyStateDescription>
      </EmptyState>
      <EmptyState size="md">
        <EmptyStateTitle as="h4">Medium, centred</EmptyStateTitle>
        <EmptyStateDescription>For a card or a section of its own.</EmptyStateDescription>
      </EmptyState>
      <EmptyState size="lg">
        <EmptyStateTitle as="h4">Large, centred</EmptyStateTitle>
        <EmptyStateDescription>For a whole page with nothing on it yet.</EmptyStateDescription>
      </EmptyState>
    </div>
  );
}
