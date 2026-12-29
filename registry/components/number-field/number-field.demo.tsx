import { NumberField } from "./number-field";

export function Demo() {
  return (
    <div className="grid max-w-xl gap-5">
      <NumberField
        label="Seats"
        defaultValue={12}
        min={1}
        max={50}
        unit="seats"
        description="Billed monthly for each seat."
      />
      <div className="grid gap-5 sm:grid-cols-3">
        <NumberField label="Small" size="sm" defaultValue={3} />
        <NumberField label="Medium" size="md" defaultValue={3} />
        <NumberField label="Large" size="lg" defaultValue={3} />
      </div>
      <NumberField
        label="Weight"
        defaultValue={2.5}
        step={0.5}
        unit="kg"
        error="Parcels over 2 kg ship by freight."
      />
      <NumberField label="Rooms" defaultValue={2} disabled description="Set by the building." />
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="number-field-group"]',
  hook: "--merino-field-bg",
  property: "background-color",
};

export const keyboardPath = [
  {
    press: "Tab",
    expectFocus: 'input[role="spinbutton"], input[inputmode="numeric"], input[inputmode="decimal"]',
  },
];
