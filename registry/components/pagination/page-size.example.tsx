"use client";

import { useState } from "react";
import { Pagination } from "./pagination";

const total = 240;

export function Example() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const first = (page - 1) * pageSize + 1;
  return (
    <div className="grid gap-2">
      <Pagination
        aria-label="Invoices"
        page={page}
        onPageChange={setPage}
        pageSize={pageSize}
        onPageSizeChange={setPageSize}
        pageSizeOptions={[10, 25, 50]}
        pageCount={Math.ceil(total / pageSize)}
      />
      <p className="text-ui-sm text-fg-muted" aria-live="polite">
        Invoices {first} to {Math.min(page * pageSize, total)} of {total}
      </p>
    </div>
  );
}
