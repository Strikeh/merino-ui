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

export function Example() {
  const [draft, setDraft] = useState("Quarterly update for the board");
  return (
    <div className="grid max-w-sm gap-3">
      <input
        aria-label="Draft title"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        className="h-(--merino-control-h-md) rounded-control border border-(--merino-field-border) bg-(--merino-field-bg) shadow-(--merino-field-shadow) px-3 text-ui-base text-fg pointer-coarse:min-h-(--merino-hit-min)"
      />
      <AlertDialog>
        <AlertDialogTrigger render={<Button className="justify-self-start" />}>
          Discard draft
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogTitle>Discard this draft?</AlertDialogTitle>
          <AlertDialogDescription>
            Your edits to "{draft || "Untitled"}" are lost. Keep editing to save them.
          </AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep editing</AlertDialogCancel>
            <AlertDialogAction onClick={() => setDraft("")}>Discard draft</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
