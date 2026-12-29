import { AsyncButton } from "./async-button";

export function SaveButton({ save }: { save: () => Promise<unknown> }) {
  return (
    <AsyncButton variant="primary" onAction={save} pendingLabel="Saving" successLabel="Saved">
      Save changes
    </AsyncButton>
  );
}
