"use client";

import { Pagination } from "./pagination";

export function Example() {
  return (
    <Pagination
      aria-label="Articles"
      defaultPage={3}
      pageCount={9}
      getHref={(page) => `#articles-${page}`}
    />
  );
}
