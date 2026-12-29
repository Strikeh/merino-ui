"use client";

import { useState, type FormEvent } from "react";
import { DatePicker } from "./date-picker";

export function Example() {
  const [due, setDue] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (!data.get("due")) {
      setError("Choose a due date.");
      setMessage(null);
      return;
    }
    setError(null);
    setMessage(`Submitted due=${data.get("due") as string}.`);
  }

  return (
    <form onSubmit={submit} noValidate className="grid max-w-sm gap-3">
      <DatePicker
        label="Due date"
        name="due"
        today="2026-12-21"
        value={due}
        onValueChange={(next) => {
          setDue(next);
          if (next) setError(null);
        }}
        error={error}
      />
      <button
        type="submit"
        className="h-(--merino-control-h-md) w-fit cursor-pointer rounded-button bg-accent px-4 text-ui-base text-accent-fg pointer-coarse:min-h-(--merino-hit-min)"
      >
        Save task
      </button>
      {message ? (
        <p role="status" className="text-ui-sm text-fg-muted">
          {message}
        </p>
      ) : null}
    </form>
  );
}
