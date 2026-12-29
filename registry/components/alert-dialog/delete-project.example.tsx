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
  AlertDialogIcon,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "./alert-dialog";

export function Example() {
  const [projectDeleted, setProjectDeleted] = useState(false);
  return (
    <div className="flex items-center gap-3">
      <AlertDialog>
        <AlertDialogTrigger render={<Button variant="destructive" disabled={projectDeleted} />}>
          Delete project
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogIcon>
            <svg
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 6h12M8 6V4.5h4V6M5.75 6l.7 9.5h7.1l.7-9.5M8.5 9v4M11.5 9v4" />
            </svg>
          </AlertDialogIcon>
          <AlertDialogTitle>Delete Harbour redesign?</AlertDialogTitle>
          <AlertDialogDescription>
            The project and its 48 files are removed for everyone on the team. This cannot be
            undone.
          </AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => setProjectDeleted(true)}>
              Delete project
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <p className="text-ui-sm text-fg-muted" role="status">
        {projectDeleted ? "Harbour redesign deleted." : "Harbour redesign is active."}
      </p>
    </div>
  );
}
