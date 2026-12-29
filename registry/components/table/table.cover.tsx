import { Badge } from "../badge/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./table";

export const coverWidth = 464;

export function Cover() {
  return (
    <Table aria-label="Recent invoices" className="w-[376px] shadow-ui-lg">
      <TableHeader>
        <TableRow>
          <TableHead>Invoice</TableHead>
          <TableHead>Status</TableHead>
          <TableHead align="end">Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>INV-0142</TableCell>
          <TableCell>
            <Badge tone="success">Paid</Badge>
          </TableCell>
          <TableCell numeric>€1,240.00</TableCell>
        </TableRow>
        <TableRow selected>
          <TableCell>INV-0141</TableCell>
          <TableCell>
            <Badge>Sent</Badge>
          </TableCell>
          <TableCell numeric>€860.00</TableCell>
        </TableRow>
        <TableRow>
          <TableCell>INV-0140</TableCell>
          <TableCell>
            <Badge tone="warning">Due</Badge>
          </TableCell>
          <TableCell numeric>€2,415.00</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}
