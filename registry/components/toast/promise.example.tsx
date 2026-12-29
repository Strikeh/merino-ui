"use client";

import { useRef } from "react";
import { ToastProvider, useToast } from "./toast";

function SaveButton() {
  const toast = useToast();
  const attempts = useRef(0);
  // The first save fails and the retry succeeds, so one press shows all three states.
  const saveInvoice = () =>
    new Promise<void>((resolve, reject) => {
      attempts.current += 1;
      const fails = attempts.current % 2 === 1;
      setTimeout(() => (fails ? reject(new Error("timeout")) : resolve()), 1500);
    });
  return (
    <button
      type="button"
      className="w-fit rounded-button border border-(--merino-control-edge) bg-piece shadow-ui-lift px-3 py-2 text-ui-base text-fg pointer-coarse:min-h-(--merino-hit-min)"
      onClick={() =>
        toast.promise(saveInvoice, {
          working: { title: "Saving invoice", description: "INV-0142" },
          done: { title: "Invoice saved", description: "INV-0142" },
          failed: { title: "Could not save", description: "No answer from the server." },
        })
      }
    >
      Save invoice
    </button>
  );
}

export function Example() {
  return (
    <ToastProvider>
      <SaveButton />
    </ToastProvider>
  );
}
