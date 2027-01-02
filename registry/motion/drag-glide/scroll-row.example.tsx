"use client";

import { useRef } from "react";
import { useDragGlide } from "./drag-glide";
import "./drag-glide.css";

const orders = ["Order 2041", "Order 2042", "Order 2043", "Order 2044", "Order 2045", "Order 2046"];

export function Example() {
  const ref = useRef<HTMLUListElement>(null);
  const glide = useDragGlide(ref, {
    onMove: ({ x }) => {
      if (ref.current) ref.current.scrollLeft = -x;
    },
  });
  return (
    <ul
      ref={ref}
      // Focus on the list lets the arrow keys scroll it.
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      aria-label="Recent orders"
      className="flex w-full max-w-sm gap-2 overflow-x-auto pb-2"
      onScroll={(event) => glide.setPosition({ x: -event.currentTarget.scrollLeft, y: 0 })}
    >
      {orders.map((order) => (
        <li
          key={order}
          className="shrink-0 rounded-card border border-hairline bg-surface p-4 text-ui-sm text-fg"
        >
          {order}
        </li>
      ))}
    </ul>
  );
}
