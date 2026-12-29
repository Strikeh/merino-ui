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
} from "./alert-dialog";

export function Example() {
  const [open, setOpen] = useState(false);
  const [signedOut, setSignedOut] = useState(false);
  return (
    <div className="flex items-center gap-3">
      <Button onClick={() => setOpen(true)}>Sign out everywhere</Button>
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent>
          <AlertDialogTitle>Sign out on every device?</AlertDialogTitle>
          <AlertDialogDescription>
            You are signed out on your 3 other devices and must sign in again there.
          </AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => setSignedOut(true)}>
              Sign out everywhere
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {signedOut ? (
        <p className="text-ui-sm text-fg-muted" role="status">
          Signed out on 3 devices.
        </p>
      ) : null}
    </div>
  );
}
