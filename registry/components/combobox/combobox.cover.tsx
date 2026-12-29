import { Combobox } from "./combobox";

const cities = [
  { value: "antwerp", label: "Antwerp" },
  { value: "bruges", label: "Bruges" },
  { value: "brussels", label: "Brussels" },
];

export const coverWidth = 392;

export function Cover() {
  return (
    <div className="w-[256px] self-start pt-7">
      <Combobox label="Ship from" options={cities} defaultValue="bruges" defaultOpen />
    </div>
  );
}
