"use client";

import { Button } from "../button/button";
import { ToastProvider, useToast } from "./toast";

function SaveButton() {
  const toast = useToast();
  return <Button onClick={() => toast.add({ title: "Saved", tone: "success" })}>Save</Button>;
}

export function App() {
  return (
    <ToastProvider>
      <SaveButton />
    </ToastProvider>
  );
}
