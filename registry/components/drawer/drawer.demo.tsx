import { useState } from "react";
import { Button } from "../button/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerTitle,
  DrawerTrigger,
} from "./drawer";

const orders = [
  { id: "ORD-2041", customer: "Harbour Bakery", total: "€ 412,00" },
  { id: "ORD-2042", customer: "Lindqvist Studio", total: "€ 1.280,50" },
  { id: "ORD-2043", customer: "Northgate Clinic", total: "€ 96,00" },
  { id: "ORD-2044", customer: "Atlas Print", total: "€ 2.115,00" },
  { id: "ORD-2045", customer: "Pelham Books", total: "€ 58,25" },
  { id: "ORD-2046", customer: "Kestrel Cycles", total: "€ 734,90" },
];

/** `open` starts the first drawer open, so a snapshot can capture it. */
export function Demo({ open }: { open?: boolean }) {
  const [applied, setApplied] = useState(0);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Drawer defaultOpen={open === true}>
        <DrawerTrigger render={<Button />}>Filters</DrawerTrigger>
        <DrawerContent>
          <DrawerTitle>Filters</DrawerTitle>
          <DrawerDescription>
            Narrow the project list by status, owner and last update.
          </DrawerDescription>
          <ul className="grid gap-2 text-ui-base text-fg">
            <li className="rounded-control border border-(--merino-control-edge) bg-fill px-3 py-2">
              Status: active
            </li>
            <li className="rounded-control border border-(--merino-control-edge) bg-fill px-3 py-2">
              Owner: anyone
            </li>
            <li className="rounded-control border border-(--merino-control-edge) bg-fill px-3 py-2">
              Updated: last 30 days
            </li>
          </ul>
          <DrawerFooter>
            <DrawerClose render={<Button />}>Reset</DrawerClose>
            <DrawerClose
              render={<Button variant="primary" />}
              onClick={() => setApplied((n) => n + 1)}
            >
              Apply filters
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
      <Drawer side="left">
        <DrawerTrigger render={<Button />}>Navigation</DrawerTrigger>
        <DrawerContent size="sm">
          <DrawerTitle>Navigation</DrawerTitle>
          <DrawerDescription>Jump to another part of the workspace.</DrawerDescription>
        </DrawerContent>
      </Drawer>
      <Drawer side="bottom">
        <DrawerTrigger render={<Button />}>Share</DrawerTrigger>
        <DrawerContent>
          <DrawerTitle>Share project</DrawerTitle>
          <DrawerDescription>Anyone with the link can view this project.</DrawerDescription>
          <DrawerFooter>
            <DrawerClose render={<Button variant="primary" />}>Copy link</DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
      <Drawer side="bottom" snapPoints={["20rem", 1]}>
        <DrawerTrigger render={<Button />}>Orders</DrawerTrigger>
        <DrawerContent showClose={false}>
          <DrawerTitle>Today's orders</DrawerTitle>
          <DrawerDescription>Drag the sheet up to see every order.</DrawerDescription>
          <ul className="grid gap-2 text-ui-base text-fg">
            {orders.map((order) => (
              <li
                key={order.id}
                className="flex justify-between gap-3 rounded-control border border-(--merino-control-edge) bg-fill px-3 py-2"
              >
                <span>
                  {order.id} <span className="ms-3">{order.customer}</span>
                </span>
                <span className="text-fg-muted tabular-nums">{order.total}</span>
              </li>
            ))}
          </ul>
          <DrawerFooter>
            <DrawerClose render={<Button />}>Close</DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
      <span className="text-ui-sm text-fg-muted" aria-live="polite">
        Applied {applied} times
      </span>
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="drawer"]',
  hook: "--merino-dialog-shadow",
  property: "box-shadow",
  open: true,
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[data-slot="drawer-trigger"]' },
  { press: "Enter", expectVisible: '[data-slot="drawer"]' },
  // The focus trap keeps Tab inside the open drawer.
  { press: "Tab", expectFocus: '[data-slot="drawer"] :focus' },
  { press: "Tab", expectFocus: '[data-slot="drawer"] :focus' },
  { press: "Tab", expectFocus: '[data-slot="drawer"] :focus' },
  { press: "Tab", expectFocus: '[data-slot="drawer"] :focus' },
  {
    press: "Escape",
    expectHidden: '[data-slot="drawer"]',
    expectFocus: '[data-slot="drawer-trigger"]',
  },
];
