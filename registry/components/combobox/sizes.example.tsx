import { Combobox } from "./combobox";

const countries = [
  { value: "be", label: "Belgium" },
  { value: "fr", label: "France" },
  { value: "nl", label: "Netherlands" },
];

export function Example() {
  return (
    <div className="grid w-full max-w-xs gap-4">
      <Combobox label="Small" size="sm" options={countries} defaultValue="fr" />
      <Combobox label="Medium" size="md" options={countries} defaultValue="fr" />
      <Combobox label="Large" size="lg" options={countries} defaultValue="fr" />
    </div>
  );
}
