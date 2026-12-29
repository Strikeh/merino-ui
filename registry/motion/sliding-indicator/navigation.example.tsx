"use client";

import { useRef, useState } from "react";
import { useSlidingIndicator } from "./sliding-indicator";
import "./sliding-indicator.css";

export function Example() {
  const ref = useRef<HTMLElement>(null);
  const [page, setPage] = useState("Home");
  useSlidingIndicator(ref, page);
  return (
    <nav ref={ref} aria-label="Main" data-merino-indicator className="flex gap-4 text-ui-sm">
      {["Home", "Pricing", "Docs"].map((name) => (
        <a
          key={name}
          href={"#" + name}
          aria-current={page === name ? "page" : undefined}
          data-active={page === name ? "true" : "false"}
          className="h-9 leading-9 pointer-coarse:h-(--merino-hit-min) pointer-coarse:leading-(--merino-hit-min)"
          onClick={() => setPage(name)}
        >
          {name}
        </a>
      ))}
      <span data-part="indicator" aria-hidden="true" className="text-accent-text" />
    </nav>
  );
}
