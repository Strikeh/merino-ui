import { DatePicker } from "./date-picker";

export const coverWidth = 560;

export function Cover() {
  return (
    <div className="w-[272px] self-start pt-3.5">
      <DatePicker
        label="Due date"
        locale="en-GB"
        defaultValue="2026-12-17"
        today="2026-12-03"
        defaultOpen
      />
    </div>
  );
}
