"use client";

import { useLayoutEffect, useRef } from "react";
import { BackToTop } from "./back-to-top";

const orders = Array.from({ length: 14 }, (_, index) => `Order ${4821 + index}, ready to ship`);

export function Example() {
  const list = useRef<HTMLDivElement>(null);
  // The button shows only after scrolling; the list opens part-way down so a still of it shows one.
  useLayoutEffect(() => {
    const el = list.current;
    if (el) el.scrollTop = (el.scrollHeight - el.clientHeight) * 0.4;
  }, []);
  return (
    <div
      ref={list}
      role="region"
      aria-label="Orders to ship"
      // A scrolling region must be reachable by keyboard, so it can scroll without a mouse.
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className="h-56 w-72 overflow-y-auto rounded-card border border-hairline bg-surface"
    >
      <ul className="divide-y divide-hairline text-ui-sm">
        {orders.map((order) => (
          <li key={order} className="px-3 py-2">
            {order}
          </li>
        ))}
      </ul>
      <BackToTop
        target={list}
        size="sm"
        showAfter={80}
        label="Back to the first order"
        className="sticky right-auto bottom-2 ms-auto me-2 mb-2 flex"
      />
    </div>
  );
}
