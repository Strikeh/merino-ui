import { Combobox } from "./combobox";

const countries = [
  { value: "be", label: "Belgium" },
  { value: "ca", label: "Canada" },
  { value: "fr", label: "France" },
  { value: "de", label: "Germany" },
  { value: "nl", label: "Netherlands" },
  { value: "pt", label: "Portugal" },
  { value: "es", label: "Spain" },
];

/** `open` starts the first list open, so a snapshot can capture it. */
export function Demo({ open }: { open?: boolean }) {
  return (
    <div className="grid min-h-96 max-w-xl content-start gap-5">
      <Combobox
        label="Country"
        options={countries}
        defaultValue="be"
        defaultOpen={open === true}
        description="Used for tax and shipping."
      />
      <Combobox label="Billing country" options={countries} placeholder="Search countries" />
      <div className="grid gap-5 sm:grid-cols-3">
        <Combobox label="Small" size="sm" options={countries} defaultValue="fr" />
        <Combobox label="Medium" size="md" options={countries} defaultValue="fr" />
        <Combobox label="Large" size="lg" options={countries} defaultValue="fr" />
      </div>
      <Combobox label="Shipping country" options={countries} error="Choose a country." />
      <Combobox label="Locked country" options={countries} defaultValue="nl" disabled />
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="combobox-popup"]',
  hook: "--merino-sheet",
  property: "background-color",
  open: true,
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[data-slot="combobox-input"]' },
  { press: "ArrowDown", expectVisible: '[data-slot="combobox-popup"]' },
  { press: "ArrowDown", expectFocus: '[data-slot="combobox-input"]' },
  { press: "Escape", expectHidden: '[data-slot="combobox-popup"]' },
];
