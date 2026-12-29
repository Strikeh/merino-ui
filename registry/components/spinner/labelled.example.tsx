import { Spinner } from "./spinner";

export function Example() {
  return (
    <div className="flex items-center justify-center rounded-card border border-border bg-surface p-6">
      <Spinner label="Loading invoices" showLabel />
    </div>
  );
}
