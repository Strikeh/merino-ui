"use client";

import { useState, type FormEvent } from "react";
import { CodeField } from "./code-field";

export function Example() {
  const [message, setMessage] = useState("The form is sent when the sixth digit is in.");

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = new FormData(event.currentTarget).get("code");
    if (typeof code !== "string") return;
    setMessage(`Sent ${code} with the form.`);
  }

  return (
    <form onSubmit={onSubmit} className="grid w-full max-w-sm gap-3">
      <CodeField label="Sign-in code" name="code" autoSubmit />
      <p className="text-ui-sm text-fg-muted" aria-live="polite">
        {message}
      </p>
    </form>
  );
}
