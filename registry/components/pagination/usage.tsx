"use client";

import { useState } from "react";
import { Pagination } from "./pagination";

export function ResultsPager({ total }: { total: number }) {
  const [page, setPage] = useState(1);
  return (
    <Pagination
      aria-label="Search results"
      page={page}
      onPageChange={setPage}
      pageCount={Math.ceil(total / 20)}
    />
  );
}
