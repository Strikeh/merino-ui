"use client";

import { ToastProvider, useToast } from "./toast";

function Controls() {
  const toast = useToast();
  return (
    <div className="flex flex-wrap gap-3">
      <button
        type="button"
        className="rounded-button border border-(--merino-control-edge) bg-piece shadow-ui-lift px-3 py-2 text-ui-base text-fg pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() =>
          toast.add({
            tone: "danger",
            urgent: true,
            title: "Payment failed",
            description: "Your card ending 4242 was declined.",
            timeout: 0,
          })
        }
      >
        Charge card
      </button>
      <button
        type="button"
        className="rounded-button border border-(--merino-control-edge) bg-piece shadow-ui-lift px-3 py-2 text-ui-base text-fg pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => toast.close()}
      >
        Dismiss all
      </button>
    </div>
  );
}

export function Example() {
  return (
    <ToastProvider limit={2} label="Billing notifications">
      <Controls />
    </ToastProvider>
  );
}
