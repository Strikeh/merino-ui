"use client";

import { Button } from "../button/button";
import { ToastProvider, useToast, type ToastOptions } from "./toast";

const samples: Array<[string, ToastOptions]> = [
  ["neutral", { title: "Draft saved" }],
  ["success", { tone: "success", title: "Project published" }],
  ["warning", { tone: "warning", title: "Storage almost full" }],
  ["danger", { tone: "danger", urgent: true, title: "Upload failed" }],
  ["info", { tone: "info", title: "New version available" }],
];

function Buttons() {
  const toast = useToast();
  return (
    <div className="flex flex-wrap justify-center gap-3">
      {samples.map(([name, options]) => (
        <Button key={name} onClick={() => toast.add(options)}>
          Show {name} toast
        </Button>
      ))}
    </div>
  );
}

export function Example() {
  return (
    <ToastProvider>
      <Buttons />
    </ToastProvider>
  );
}
