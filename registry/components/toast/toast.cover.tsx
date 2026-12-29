"use client";

import { useEffect, useRef, useState } from "react";
import { ToastProvider, useToast } from "./toast";

function Open() {
  const toast = useToast();
  const opened = useRef(false);
  useEffect(() => {
    if (opened.current) return;
    opened.current = true;
    toast.add({
      tone: "success",
      title: "Project published",
      description: "It is live for everyone.",
      action: { label: "Undo", onClick: () => undefined },
      timeout: 0,
    });
  }, [toast]);
  return null;
}

export function Cover() {
  const [box, setBox] = useState<HTMLDivElement | null>(null);
  return (
    // A transformed box holds the fixed stack, so the toast lands on the canvas and not in the
    // window's corner.
    <div ref={setBox} className="relative h-[116px] w-[292px] translate-z-0">
      {box ? (
        <ToastProvider container={box} className="inset-x-0 bottom-0 w-full sm:inset-x-0 sm:w-full">
          <Open />
        </ToastProvider>
      ) : null}
    </div>
  );
}
