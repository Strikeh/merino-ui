import { ScrollArea } from "./scroll-area";

const orders = [
  "Order 4821 · Ghent",
  "Order 4822 · Antwerp",
  "Order 4823 · Leuven",
  "Order 4824 · Bruges",
  "Order 4825 · Namur",
  "Order 4826 · Liège",
  "Order 4827 · Mechelen",
  "Order 4828 · Hasselt",
];

export function Example() {
  return (
    <ScrollArea aria-label="Recent orders" className="h-40 w-64 rounded-card border border-border">
      <ul className="divide-y divide-border text-ui-sm">
        {orders.map((order) => (
          <li key={order} className="px-3 py-2">
            {order}
          </li>
        ))}
      </ul>
    </ScrollArea>
  );
}
