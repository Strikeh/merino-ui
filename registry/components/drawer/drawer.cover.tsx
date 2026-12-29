"use client";

import { useState } from "react";
import { Lines, Page } from "../../covers/kit";
import { Button } from "../button/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerTitle,
} from "./drawer";

export const coverWidth = 600;

export function Cover() {
  const [page, setPage] = useState<HTMLDivElement | null>(null);
  return (
    <Page className="w-[500px]">
      {/* A transformed box holds the fixed panel, so it opens inside the page and not the window. */}
      <div ref={setPage} className="relative h-[266px] translate-z-0 overflow-hidden p-6">
        <Lines widths={["24%"]} bar="h-3.5" />
        <Lines className="mt-6" widths={["44%", "38%", "42%", "30%", "40%", "26%"]} />
        <Drawer open>
          <DrawerContent container={page} className="w-[250px]">
            <DrawerTitle>Filters</DrawerTitle>
            <DrawerDescription>Narrow the list by status, owner and date.</DrawerDescription>
            <DrawerFooter>
              <DrawerClose render={<Button variant="ghost" />}>Reset</DrawerClose>
              <DrawerClose render={<Button variant="primary" />}>Apply</DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      </div>
    </Page>
  );
}
