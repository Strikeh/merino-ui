import { DatePicker } from "./date-picker";

export function Example() {
  return (
    <div className="grid w-full max-w-xs gap-4">
      <DatePicker
        label="Small"
        size="sm"
        locale="en-GB"
        today="2026-12-21"
        defaultValue="2026-12-01"
      />
      <DatePicker
        label="Medium"
        size="md"
        locale="en-GB"
        today="2026-12-21"
        defaultValue="2026-12-01"
      />
      <DatePicker
        label="Large"
        size="lg"
        locale="en-GB"
        today="2026-12-21"
        defaultValue="2026-12-01"
      />
    </div>
  );
}
