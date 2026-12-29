"use client";

import { useState } from "react";
import { ToastProvider, useToast } from "./toast";

function DeleteButton() {
  const toast = useToast();
  const [restored, setRestored] = useState(false);
  return (
    <div className="grid gap-3">
      <button
        type="button"
        className="w-fit rounded-button border border-(--merino-control-edge) bg-piece shadow-ui-lift px-3 py-2 text-ui-base text-fg pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => {
          setRestored(false);
          toast.add({
            title: "Invoice INV-0042 deleted",
            description: "It stays in the trash for 30 days.",
            action: { label: "Undo", onClick: () => setRestored(true) },
            timeout: 8000,
          });
        }}
      >
        Delete invoice
      </button>
      <p className="text-ui-sm text-fg-muted" aria-live="polite">
        {restored ? "Invoice restored." : "Press delete, then undo from the toast."}
      </p>
    </div>
  );
}

export function Example() {
  return (
    <ToastProvider>
      <DeleteButton />
    </ToastProvider>
  );
}
