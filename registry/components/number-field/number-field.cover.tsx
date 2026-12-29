import { Panel } from "../../covers/kit";
import { NumberField } from "./number-field";

export const coverWidth = 304;

export function Cover() {
  return (
    <Panel className="w-[216px]">
      <NumberField label="Seats" defaultValue={12} min={1} max={50} unit="seats" />
    </Panel>
  );
}
