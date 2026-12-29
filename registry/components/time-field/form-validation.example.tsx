"use client";

import { useState, type FormEvent } from "react";
import { TimeField } from "./time-field";

export function Example() {
  const [start, setStart] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!start) {
      setError("Choose a start time.");
      setMessage(null);
      return;
    }
    setError(null);
    setMessage(`Submitted start=${start}.`);
  }

  return (
    <form onSubmit={submit} noValidate className="grid max-w-sm gap-3">
      <TimeField
        label="Start time"
        name="start"
        locale="en-GB"
        value={start}
        onValueChange={(next) => {
          setStart(next);
          if (next) setError(null);
        }}
        error={error}
      />
      <button
        type="submit"
        className="h-(--merino-control-h-md) w-fit cursor-pointer rounded-button bg-accent px-4 text-ui-base text-accent-fg pointer-coarse:min-h-(--merino-hit-min)"
      >
        Save shift
      </button>
      {message ? (
        <p role="status" className="text-ui-sm text-fg-muted">
          {message}
        </p>
      ) : null}
    </form>
  );
}
