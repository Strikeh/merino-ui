import { StatusDot, type StatusDotTone } from "./status-dot";

const services: Array<{ name: string; tone: StatusDotTone; state: string; checked: string }> = [
  { name: "Checkout API", tone: "success", state: "Operational", checked: "2 minutes ago" },
  { name: "Image processing", tone: "warning", state: "Degraded", checked: "5 minutes ago" },
  { name: "Email delivery", tone: "danger", state: "Outage", checked: "1 minute ago" },
  { name: "Reporting", tone: "neutral", state: "Paused", checked: "3 hours ago" },
];

export function Example() {
  return (
    <ul className="grid max-w-md gap-3">
      {services.map((service) => (
        <li key={service.name} className="flex items-center gap-3 text-ui-base text-fg">
          <StatusDot tone={service.tone} label={service.state} />
          <span className="flex-1">{service.name}</span>
          <span className="text-ui-sm text-fg-muted">Checked {service.checked}</span>
        </li>
      ))}
    </ul>
  );
}
