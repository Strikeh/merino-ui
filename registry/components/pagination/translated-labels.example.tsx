"use client";

import { Pagination } from "./pagination";

export function Example() {
  return (
    <Pagination
      aria-label="Commandes"
      defaultPage={3}
      pageCount={8}
      labels={{
        previous: "Page précédente",
        next: "Page suivante",
        page: (page) => `Page ${page} sur 8`,
      }}
    />
  );
}
