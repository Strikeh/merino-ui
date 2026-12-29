import { Badge, type BadgeStatus } from "./badge";

const orders: Array<{ id: string; total: string; status: BadgeStatus; text: string }> = [
  { id: "#4821", total: "128.00 EUR", status: "done", text: "Delivered" },
  { id: "#4822", total: "64.50 EUR", status: "running", text: "Shipping" },
  { id: "#4823", total: "212.90 EUR", status: "pending", text: "Payment pending" },
  { id: "#4824", total: "39.00 EUR", status: "failed", text: "Refused" },
  { id: "#4825", total: "87.20 EUR", status: "draft", text: "Draft" },
];

export function Example() {
  return (
    <ul className="grid max-w-md gap-2 text-ui-base text-fg">
      {orders.map((order) => (
        <li key={order.id} className="flex items-center justify-between gap-3">
          <span>
            {order.id} <span className="text-fg-muted">{order.total}</span>
          </span>
          <Badge status={order.status}>{order.text}</Badge>
        </li>
      ))}
    </ul>
  );
}
