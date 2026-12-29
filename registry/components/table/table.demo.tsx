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

const invoices = [
  { id: "INV-0042", client: "Northwind Traders", status: "Paid", amount: "€1,240.00" },
  { id: "INV-0041", client: "Lumen Studio", status: "Overdue", amount: "€860.50" },
  { id: "INV-0040", client: "Harbour & Co", status: "Draft", amount: "€2,015.00" },
  { id: "INV-0039", client: "Fieldwork Ltd", status: "Paid", amount: "€390.00" },
];

export function Demo() {
  return (
    <div className="flex max-w-3xl flex-col gap-8">
      <Table aria-label="Recent invoices" striped>
        <TableCaption>Recent invoices</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Invoice</TableHead>
            <TableHead>Client</TableHead>
            <TableHead>Status</TableHead>
            <TableHead align="end">Amount</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {invoices.map((invoice, index) => (
            <TableRow key={invoice.id} selected={index === 1}>
              <TableHead scope="row" className="text-fg">
                {invoice.id}
              </TableHead>
              <TableCell>{invoice.client}</TableCell>
              <TableCell>{invoice.status}</TableCell>
              <TableCell numeric>{invoice.amount}</TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell colSpan={3}>Total</TableCell>
            <TableCell numeric>€4,505.50</TableCell>
          </TableRow>
        </TableFooter>
      </Table>

      <Table
        aria-label="Quarterly figures, scrolls sideways"
        density="comfortable"
        className="max-w-sm"
      >
        <TableHeader>
          <TableRow>
            <TableHead>Region</TableHead>
            <TableHead align="end">Q1</TableHead>
            <TableHead align="end">Q2</TableHead>
            <TableHead align="end">Q3</TableHead>
            <TableHead align="end">Q4</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>Benelux</TableCell>
            <TableCell numeric>1,204</TableCell>
            <TableCell numeric>1,388</TableCell>
            <TableCell numeric>1,271</TableCell>
            <TableCell numeric>1,502</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>Nordics</TableCell>
            <TableCell numeric>640</TableCell>
            <TableCell numeric>702</TableCell>
            <TableCell numeric>715</TableCell>
            <TableCell numeric>790</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="table-header"]',
  hook: "--merino-surface-sunken",
  property: "background-color",
};

export const keyboardPath = [{ press: "Tab", expectFocus: '[data-slot="table"]:focus' }];
