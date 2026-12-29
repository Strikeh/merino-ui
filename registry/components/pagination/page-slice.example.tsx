"use client";

import { useState } from "react";
import { Pagination } from "./pagination";

const customers = [
  "Amara Okafor",
  "Bruno Keller",
  "Chiara Rossi",
  "Daniel Weiss",
  "Elena Petrova",
  "Farid Haddad",
  "Greta Lindholm",
  "Hiro Tanaka",
  "Ines Duarte",
  "Jonas Berg",
  "Kavya Menon",
  "Lucas Moreau",
];
const perPage = 4;

export function Example() {
  const [page, setPage] = useState(1);
  const visible = customers.slice((page - 1) * perPage, page * perPage);
  return (
    <div className="grid max-w-sm gap-4">
      <ul aria-label="Customers" className="grid gap-1 text-ui-base text-fg">
        {visible.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
      <Pagination
        aria-label="Customer pages"
        page={page}
        onPageChange={setPage}
        pageCount={Math.ceil(customers.length / perPage)}
      />
    </div>
  );
}
