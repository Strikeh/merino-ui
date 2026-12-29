import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./table";

const orders = Array.from({ length: 12 }, (_, index) => ({
  id: `ORD-${1200 + index}`,
  customer: ["Northwind Traders", "Lumen Studio", "Harbour & Co", "Fieldwork Ltd"][index % 4],
  total: `€${(120 + index * 37.5).toFixed(2)}`,
}));

export function Example() {
  return (
    <div className="max-h-64 max-w-xl overflow-auto">
      <Table aria-label="Open orders" stickyHeader striped>
        <TableHeader>
          <TableRow>
            <TableHead>Order</TableHead>
            <TableHead>Customer</TableHead>
            <TableHead align="end">Total</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.map((order) => (
            <TableRow key={order.id}>
              <TableCell>{order.id}</TableCell>
              <TableCell>{order.customer}</TableCell>
              <TableCell numeric>{order.total}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
