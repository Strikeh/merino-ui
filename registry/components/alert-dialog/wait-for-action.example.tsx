"use client";

import { useState } from "react";
import { Button } from "../button/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "./alert-dialog";

const emptyTrash = () => new Promise<void>((resolve) => setTimeout(resolve, 1200));

export function Example() {
  const [open, setOpen] = useState(false);
  const [emptying, setEmptying] = useState(false);
  const [fileCount, setFileCount] = useState(23);
  return (
    <div className="flex items-center gap-3">
      <AlertDialog open={open} onOpenChange={(next) => emptying || setOpen(next)}>
        <AlertDialogTrigger render={<Button disabled={fileCount === 0} />}>
          Empty trash
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogTitle>Empty the trash?</AlertDialogTitle>
          <AlertDialogDescription>
            {fileCount} files are deleted for good. Files you restore first are kept.
          </AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={emptying}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              render={<Button variant="destructive" loading={emptying} />}
              onClick={(event) => {
                // The dialog stays open until the request ends, so a failure could still be shown here.
                event.preventBaseUIHandler();
                setEmptying(true);
                void emptyTrash().then(() => {
                  setEmptying(false);
                  setFileCount(0);
                  setOpen(false);
                });
              }}
            >
              Empty trash
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <p className="text-ui-sm text-fg-muted" role="status">
        {fileCount === 0 ? "The trash is empty." : `${fileCount} files in the trash.`}
      </p>
    </div>
  );
}
