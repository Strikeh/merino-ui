import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./table";

export function InvoiceList() {
  return (
    <Table aria-label="Recent invoices">
      <TableHeader>
        <TableRow>
          <TableHead>Invoice</TableHead>
          <TableHead>Status</TableHead>
          <TableHead align="end">Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>INV-0042</TableCell>
          <TableCell>Paid</TableCell>
          <TableCell numeric>€1,240.00</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}
