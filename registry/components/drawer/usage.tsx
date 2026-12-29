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

export function FilterDrawer() {
  return (
    <Drawer>
      <DrawerTrigger render={<Button />}>Filters</DrawerTrigger>
      <DrawerContent>
        <DrawerTitle>Filters</DrawerTitle>
        <DrawerDescription>Narrow the list by status, owner and date.</DrawerDescription>
        <DrawerFooter>
          <DrawerClose render={<Button variant="ghost" />}>Reset</DrawerClose>
          <DrawerClose render={<Button variant="primary" />}>Apply filters</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
