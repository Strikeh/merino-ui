import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "./table";

const orders = [
  { id: "ORD-311", client: "Northwind Traders", amount: "€1,240.00" },
  { id: "ORD-310", client: "Lumen Studio", amount: "€860.50" },
  { id: "ORD-309", client: "Harbour & Co", amount: "€2,015.00" },
];

export function Example() {
  return (
    <Table aria-label="Recent orders" striped className="max-w-xl">
      <TableCaption>Recent orders</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Order</TableHead>
          <TableHead>Client</TableHead>
          <TableHead align="end">Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {orders.map((order, index) => (
          <TableRow key={order.id} selected={index === 1}>
            <TableHead scope="row" className="text-fg">
              {order.id}
            </TableHead>
            <TableCell>{order.client}</TableCell>
            <TableCell numeric>{order.amount}</TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={2}>Total</TableCell>
          <TableCell numeric>€4,115.50</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}
