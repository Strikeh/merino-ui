import { Meter } from "./meter";

export function Demo() {
  return (
    <div className="grid max-w-md gap-6">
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
      <Meter label="Seats" value={9} max={10} valueText="9 of 10 seats" tone="warning" />
      <Meter label="API calls this month" value={42} showValue />
      <div className="grid gap-3">
        <Meter aria-label="Small meter" size="sm" value={40} />
        <Meter aria-label="Medium meter" size="md" value={40} />
        <Meter aria-label="Large meter" size="lg" value={40} />
      </div>
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="meter"][data-tone="accent"] [data-slot="meter-indicator"]',
  hook: "--merino-track-on",
  property: "background-color",
  accent: true,
};

export const keyboardPath = [
  { press: "Tab", expectHidden: '[data-slot="meter"]:focus, [data-slot="meter"] :focus' },
];
