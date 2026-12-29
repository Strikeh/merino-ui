import { Meter } from "./meter";

export function Example() {
  return (
    <div className="max-w-md">
      <Meter
        label="Storage"
        max={10}
        valueText="7.2 of 10 GB"
        segments={[
          { label: "Files", value: 4.8, valueText: "4.8 GB" },
          { label: "Photos", value: 1.6, valueText: "1.6 GB" },
          { label: "Backups", value: 0.8, valueText: "0.8 GB" },
        ]}
      />
    </div>
  );
}
