import { NumberField } from "./number-field";

export function SeatPicker() {
  return <NumberField label="Seats" defaultValue={12} min={1} max={50} unit="seats" />;
}
