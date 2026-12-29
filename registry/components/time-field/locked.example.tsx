import { TimeField } from "./time-field";

export function Example() {
  return (
    <div className="grid w-full max-w-xs gap-4">
      <TimeField label="Locked time" locale="en-GB" defaultValue="17:00" disabled />
    </div>
  );
}
