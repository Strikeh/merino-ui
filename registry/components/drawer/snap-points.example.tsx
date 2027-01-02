"use client";

import { useState } from "react";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerTitle,
  DrawerTrigger,
  type DrawerSnapPoint,
} from "./drawer";

const button =
  "inline-flex h-(--merino-control-h-md) cursor-pointer items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)";

const PART = "20rem";
const SNAP_POINTS: DrawerSnapPoint[] = [PART, 1];

const orders = [
  { id: "ORD-2041", customer: "Harbour Bakery", total: "€ 412,00" },
  { id: "ORD-2042", customer: "Lindqvist Studio", total: "€ 1.280,50" },
  { id: "ORD-2043", customer: "Northgate Clinic", total: "€ 96,00" },
  { id: "ORD-2044", customer: "Atlas Print", total: "€ 2.115,00" },
  { id: "ORD-2045", customer: "Pelham Books", total: "€ 58,25" },
  { id: "ORD-2046", customer: "Kestrel Cycles", total: "€ 734,90" },
];

export function Example() {
  const [snap, setSnap] = useState<DrawerSnapPoint | null>(PART);
  const expanded = snap === 1;
  return (
    <Drawer side="bottom" snapPoints={SNAP_POINTS} snapPoint={snap} onSnapPointChange={setSnap}>
      <DrawerTrigger className={button}>Open orders</DrawerTrigger>
      <DrawerContent showClose={false}>
        <DrawerTitle>Today's orders</DrawerTitle>
        <DrawerDescription>
          Drag the sheet up for the full list, or use the button for the same step.
        </DrawerDescription>
        <ul className="grid gap-2 text-ui-base text-fg">
          {orders.map((order) => (
            <li
              key={order.id}
              className="flex justify-between rounded-control border border-(--merino-control-edge) bg-fill px-3 py-2"
            >
              <span>
                {order.id} <span className="ms-3">{order.customer}</span>
              </span>
              <span className="tabular-nums">{order.total}</span>
            </li>
          ))}
        </ul>
        <DrawerFooter>
          <button type="button" className={button} onClick={() => setSnap(expanded ? PART : 1)}>
            {expanded ? "Show less" : "Show all"}
          </button>
          <DrawerClose className={button}>Close</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
