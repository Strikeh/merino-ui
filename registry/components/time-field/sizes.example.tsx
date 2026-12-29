import { TimeField } from "./time-field";

export function Example() {
  return (
    <div className="grid w-full max-w-xs gap-4">
      <TimeField label="Small" size="sm" locale="en-GB" defaultValue="08:00" />
      <TimeField label="Medium" size="md" locale="en-GB" defaultValue="08:00" />
      <TimeField label="Large" size="lg" locale="en-GB" defaultValue="08:00" />
    </div>
  );
}
