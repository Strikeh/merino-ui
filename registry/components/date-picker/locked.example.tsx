import { DatePicker } from "./date-picker";

export function Example() {
  return (
    <div className="grid w-full max-w-xs gap-4">
      <DatePicker
        label="Locked date"
        locale="en-GB"
        today="2026-12-21"
        defaultValue="2026-11-30"
        disabled
      />
    </div>
  );
}
