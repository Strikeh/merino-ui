import { Badge } from "./badge";

export function PlanRow() {
  return (
    <div className="flex items-center gap-2">
      <span>Team plan</span>
      <Badge tone="success" dot>
        Active
      </Badge>
      <Badge tone="accent" variant="solid">
        12
      </Badge>
    </div>
  );
}
