import { Select } from "./select";

const schedules = [
  { value: "daily", label: "Every day at 02:00" },
  { value: "weekly", label: "Every Sunday at 02:00" },
  { value: "hourly", label: "Every hour (Business plan)", disabled: true },
];

export function Example() {
  return (
    <Select
      label="Backup schedule"
      options={schedules}
      defaultValue="daily"
      description="Hourly backups come with the Business plan."
      className="max-w-sm"
    />
  );
}
