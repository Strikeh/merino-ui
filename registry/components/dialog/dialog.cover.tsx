import { Button } from "../button/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "./dialog";

export function Cover() {
  return (
    <Dialog defaultOpen>
      <DialogContent className="w-[292px]">
        <DialogTitle>Invite the team?</DialogTitle>
        <DialogDescription>Four people get a link to Harbour by email.</DialogDescription>
        <DialogFooter>
          <DialogClose render={<Button variant="ghost" />}>Not now</DialogClose>
          <DialogClose render={<Button variant="primary" />}>Send invites</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
