import { NumberField } from "./number-field";

export function Example() {
  return (
    <div className="grid max-w-sm gap-5">
      <NumberField label="Seats" defaultValue={12} min={1} max={50} unit="seats" />
      <NumberField
        label="Order quantity"
        defaultValue={24}
        min={12}
        step={12}
        unit="bottles"
        description="Sold by the case of 12."
      />
    </div>
  );
}
