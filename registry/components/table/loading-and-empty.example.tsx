"use client";

import { useState } from "react";
import { EmptyState, EmptyStateDescription, EmptyStateTitle } from "../empty-state/empty-state";
import { Skeleton } from "../skeleton/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./table";

export function Example() {
  const [waiting, setWaiting] = useState(true);
  return (
    <div className="grid w-full max-w-md gap-3">
      <Table aria-label="Payments" aria-busy={waiting}>
        <TableHeader>
          <TableRow>
            <TableHead>Client</TableHead>
            <TableHead align="end">Amount</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {waiting ? (
            ["w-32", "w-40", "w-28"].map((width) => (
              <TableRow key={width}>
                <TableCell>
                  <Skeleton shape="text" className={width} />
                </TableCell>
                <TableCell>
                  <Skeleton shape="text" className="ms-auto w-16" />
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={2}>
                <EmptyState size="sm">
                  <EmptyStateTitle>No payments yet</EmptyStateTitle>
                  <EmptyStateDescription>
                    Payments show here once a client settles an invoice.
                  </EmptyStateDescription>
                </EmptyState>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      <button
        type="button"
        className="inline-flex h-9 w-fit items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => setWaiting((value) => !value)}
      >
        {waiting ? "Finish loading" : "Load again"}
      </button>
    </div>
  );
}
