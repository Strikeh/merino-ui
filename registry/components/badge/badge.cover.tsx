import { Panel } from "../../covers/kit";
import { Badge, type BadgeStatus } from "./badge";

const orders: { name: string; status: BadgeStatus; label: string }[] = [
  { name: "Spring campaign", status: "done", label: "Live" },
  { name: "Price update", status: "review", label: "In review" },
  { name: "Autumn lookbook", status: "attention", label: "Needs a photo" },
];

export function Cover() {
  return (
    <Panel className="w-[288px] divide-y divide-border-subtle p-0">
      {orders.map((order) => (
        <div key={order.name} className="flex h-12 items-center justify-between px-4 font-medium">
          {order.name}
          <Badge status={order.status}>{order.label}</Badge>
        </div>
      ))}
    </Panel>
  );
}
