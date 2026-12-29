import { StatusDot } from "./status-dot";

export function Example() {
  return (
    <div className="flex max-w-md flex-col gap-4 text-ui-base text-fg">
      <p className="flex items-center gap-2">
        <StatusDot tone="success" label="Online" className="size-3" />
        <span>Amélie Dubois is online</span>
      </p>
      <p className="flex items-center gap-2">
        <StatusDot tone="warning" label="Away" className="size-1.5" />
        <span>Tomas Berg is away</span>
      </p>
      <p className="flex items-center gap-2">
        <StatusDot tone="neutral" label="Offline" className="animate-none" />
        <span>Priya Raman was last seen on Friday</span>
      </p>
    </div>
  );
}
