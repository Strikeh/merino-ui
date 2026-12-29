import { NumberField } from "./number-field";

export function Example() {
  return (
    <div className="grid w-full max-w-xs gap-4">
      <NumberField label="Small" size="sm" defaultValue={3} />
      <NumberField label="Medium" size="md" defaultValue={3} />
      <NumberField label="Large" size="lg" defaultValue={3} />
    </div>
  );
}
