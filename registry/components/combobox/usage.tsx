import { Combobox } from "./combobox";

const countries = [
  { value: "be", label: "Belgium" },
  { value: "fr", label: "France" },
];

export function CountryField() {
  return <Combobox label="Country" options={countries} placeholder="Search countries" />;
}
