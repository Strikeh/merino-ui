"use client";

import { useCallback, useEffect } from "react";
import { Button } from "../button/button";
import { ToastProvider, useToast, type ToastTone } from "./toast";

type Values = Record<string, string | number | boolean>;

const messages: Record<ToastTone, { title: string; description: string }> = {
  neutral: { title: "Draft saved", description: "Your changes are stored on this device." },
  success: { title: "Project published", description: "It is live at your project address." },
  warning: { title: "Storage almost full", description: "You have used 92 percent of your plan." },
  danger: { title: "Upload failed", description: "Check your connection and try again." },
  info: { title: "New version available", description: "Reload to get the latest improvements." },
};

function Part({ tone, held, onClose }: { tone: ToastTone; held: boolean; onClose: () => void }) {
  const toast = useToast();
  useEffect(() => {
    if (!held) return;
    // Closing it here, for a new tone, must not count as the reader closing it.
    let current = true;
    const id = toast.add({
      tone,
      ...messages[tone],
      timeout: 0,
      onClose: () => {
        if (current) onClose();
      },
    });
    return () => {
      current = false;
      toast.close(id);
    };
  }, [toast, tone, held, onClose]);
  return <Button onClick={() => toast.add({ tone, ...messages[tone] })}>Show toast</Button>;
}

/** The one toast the settings panel changes: shown from its button, or held by the Toast setting. */
export function Play({
  values,
  onChange,
}: {
  values: Values;
  onChange: (prop: string, value: string) => void;
}) {
  const hide = useCallback(() => onChange("shown", "hidden"), [onChange]);
  return (
    <ToastProvider>
      <Part tone={values.tone as ToastTone} held={values.shown === "shown"} onClose={hide} />
    </ToastProvider>
  );
}

/** A toast is added by a call, not written as an element. */
export function snippet(values: Values) {
  const tone = values.tone as ToastTone;
  const written = tone === "neutral" ? "" : `tone: "${tone}", `;
  return { line: `toast.add({ ${written}title: "${messages[tone].title}" })` };
}
