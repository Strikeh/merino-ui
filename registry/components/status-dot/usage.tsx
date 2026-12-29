import { StatusDot } from "./status-dot";

export function ServerRow({ online }: { online: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <StatusDot tone={online ? "success" : "danger"} label={online ? "Online" : "Offline"} />
      <span>api-eu-1</span>
    </div>
  );
}
