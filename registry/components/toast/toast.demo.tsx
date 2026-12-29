import { useEffect, useRef } from "react";
import { Button } from "../button/button";
import { ToastProvider, useToast, type ToastOptions } from "./toast";

const samples: Array<{ label: string; options: ToastOptions }> = [
  {
    label: "Neutral",
    options: { title: "Draft saved", description: "Your changes are stored on this device." },
  },
  {
    label: "Success",
    options: {
      tone: "success",
      title: "Project published",
      description: "It is live at your project address.",
    },
  },
  {
    label: "Warning",
    options: {
      tone: "warning",
      title: "Storage almost full",
      description: "You have used 92 percent of your plan.",
    },
  },
  {
    label: "Danger",
    options: {
      tone: "danger",
      urgent: true,
      title: "Upload failed",
      description: "Check your connection and try again.",
    },
  },
  {
    label: "Info",
    options: {
      tone: "info",
      title: "New version available",
      action: { label: "Reload", onClick: () => undefined },
    },
  },
];

function Buttons({ open }: { open: boolean }) {
  const toast = useToast();
  const seeded = useRef(false);
  useEffect(() => {
    if (!open || seeded.current) return;
    seeded.current = true;
    for (const sample of samples.slice(1, 4)) toast.add({ ...sample.options, timeout: 0 });
  }, [open, toast]);
  return (
    <div className="flex flex-wrap gap-3">
      {samples.map((sample) => (
        <Button key={sample.label} onClick={() => toast.add(sample.options)}>
          Show {sample.label.toLowerCase()} toast
        </Button>
      ))}
      <Button
        onClick={() =>
          toast.promise(() => new Promise((resolve) => setTimeout(resolve, 3000)), {
            working: { title: "Saving invoice", description: "INV-0142" },
            done: { title: "Invoice saved", description: "INV-0142" },
            failed: "Could not save",
          })
        }
      >
        Show working toast
      </Button>
    </div>
  );
}

/** `open` seeds three toasts that stay, so a snapshot can capture them. */
export function Demo({ open }: { open?: boolean }) {
  return (
    <ToastProvider>
      <Buttons open={open === true} />
    </ToastProvider>
  );
}

export const themeProbe = {
  selector: '[data-slot="toast"]',
  hook: "--merino-toast-shadow",
  property: "box-shadow",
  open: true,
};

export const keyboardPath = [
  { press: "Tab", expectFocus: "button" },
  { press: "Enter", expectVisible: '[data-slot="toast"]' },
];
