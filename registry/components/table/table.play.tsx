"use client";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./table";

type Values = Record<string, string | number | boolean>;

const invoices = [
  ["INV-0042", "Northwind Traders", "Paid", "14 Dec 2026", "€1,240.00"],
  ["INV-0041", "Lumen Studio", "Overdue", "2 Dec 2026", "€860.50"],
  ["INV-0040", "Harbour & Co", "Draft", "28 Nov 2026", "€2,015.00"],
  ["INV-0039", "Fieldwork Ltd", "Paid", "21 Nov 2026", "€390.00"],
  ["INV-0038", "Ostrava Labs", "Paid", "17 Nov 2026", "€1,105.00"],
  ["INV-0037", "Kestrel Bikes", "Overdue", "9 Nov 2026", "€640.00"],
  ["INV-0036", "Northwind Traders", "Paid", "4 Nov 2026", "€975.25"],
  ["INV-0035", "Lumen Studio", "Paid", "30 Oct 2026", "€1,480.00"],
];

/** The one table the settings panel changes: tall enough that a sticky header has rows to hold. */
export function Play({ values }: { values: Values }) {
  return (
    <Table
      aria-label="Recent invoices"
      density={values.density as "compact" | "standard" | "comfortable"}
      striped={values.striped === true}
      stickyHeader={values.stickyHeader === true}
      // Without wrapping, a phone scrolls the table sideways instead of stacking its words.
      className="max-h-72 w-full max-w-2xl whitespace-nowrap"
    >
      <TableHeader>
        <TableRow>
          <TableHead>Invoice</TableHead>
          <TableHead>Client</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Issued</TableHead>
          <TableHead align="end">Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {invoices.map(([id, client, status, issued, amount]) => (
          <TableRow key={id}>
            <TableHead scope="row" className="text-fg">
              {id}
            </TableHead>
            <TableCell>{client}</TableCell>
            <TableCell>{status}</TableCell>
            <TableCell>{issued}</TableCell>
            <TableCell numeric>{amount}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export function snippet() {
  return { children: "…", props: [`aria-label="Recent invoices"`] };
}
