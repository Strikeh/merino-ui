"use client";

import { Button } from "../button/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerTitle,
  DrawerTrigger,
  type DrawerSide,
  type DrawerSize,
} from "./drawer";

type Values = Record<string, string | number | boolean>;

/** Opening from the panel leaves focus on the control that did it. */
const unlessFromThePanel = (interaction: string) => interaction !== "";

const filters = ["Status: active", "Owner: anyone", "Updated: last 30 days", "Label: any"];

/** The one drawer the settings panel changes. */
export function Play({
  values,
  onChange,
}: {
  values: Values;
  onChange: (prop: string, value: boolean) => void;
}) {
  return (
    <Drawer
      open={values.open === true}
      onOpenChange={(open) => onChange("open", open)}
      side={values.side as DrawerSide}
    >
      <DrawerTrigger render={<Button />}>Filters</DrawerTrigger>
      <DrawerContent
        size={values.size as DrawerSize}
        showClose={values.showClose === true}
        initialFocus={unlessFromThePanel}
        finalFocus={unlessFromThePanel}
      >
        <DrawerTitle>Filters</DrawerTitle>
        <DrawerDescription>Narrow the project list by status and owner.</DrawerDescription>
        <ul className="grid gap-2 text-ui-base text-fg">
          {filters.map((filter) => (
            <li
              key={filter}
              className="rounded-control border border-(--merino-control-edge) bg-fill px-3 py-2"
            >
              {filter}
            </li>
          ))}
        </ul>
        <DrawerFooter>
          <DrawerClose render={<Button />}>Reset</DrawerClose>
          <DrawerClose render={<Button variant="primary" />}>Apply filters</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

export function snippet() {
  return { children: "…" };
}
