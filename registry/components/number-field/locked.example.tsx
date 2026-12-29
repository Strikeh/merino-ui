import { NumberField } from "./number-field";

export function Example() {
  return (
    <div className="grid w-full max-w-xs gap-4">
      <NumberField label="Rooms" defaultValue={2} disabled description="Set by the building." />
    </div>
  );
}
