import { Panel } from "../../covers/kit";
import { StatusDot } from "./status-dot";

const servers = [
  { name: "Website", tone: "success", label: "Online" },
  { name: "Payments", tone: "warning", label: "Slow" },
  { name: "Email", tone: "success", label: "Online" },
] as const;

export const coverWidth = 280;

export function Cover() {
  return (
    <Panel className="grid w-[208px] gap-2.5">
      {servers.map(({ name, tone, label }) => (
        <div key={name} className="flex items-center gap-2.5">
          <StatusDot tone={tone} label={label} />
          <span className="font-medium">{name}</span>
          <span className="ms-auto text-ui-sm text-fg-muted">{label}</span>
        </div>
      ))}
    </Panel>
  );
}
