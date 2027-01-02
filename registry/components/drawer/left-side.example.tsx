import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerTitle,
  DrawerTrigger,
} from "./drawer";

const button =
  "inline-flex h-(--merino-control-h-md) cursor-pointer items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)";

const link = "flex items-center pointer-coarse:min-h-(--merino-hit-min)";

export function Example() {
  return (
    <Drawer side="left" modal={false}>
      <DrawerTrigger className={button}>Open navigation</DrawerTrigger>
      <DrawerContent size="sm">
        <DrawerTitle>Navigation</DrawerTitle>
        <DrawerDescription>Jump to a section of the workspace.</DrawerDescription>
        <nav aria-label="Workspace" className="grid gap-1 text-ui-base text-fg">
          <a href="#projects" className={link}>
            Projects
          </a>
          <a href="#members" className={link}>
            Members
          </a>
          <a href="#billing" className={link}>
            Billing
          </a>
        </nav>
        <DrawerFooter>
          <DrawerClose className={button}>Close</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
