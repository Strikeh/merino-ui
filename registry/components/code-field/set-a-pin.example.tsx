"use client";

import { useState, type FormEvent } from "react";
import { Button } from "../button/button";
import { CodeField } from "./code-field";

export function Example() {
  const [pin, setPin] = useState("");
  const [again, setAgain] = useState("");
  const [error, setError] = useState<{ pin?: string; again?: string }>({});
  const [saved, setSaved] = useState(false);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const wrong =
      pin.length < 4
        ? { pin: "Enter four digits." }
        : pin !== again
          ? { again: "The two PINs do not match." }
          : undefined;
    setError(wrong ?? {});
    setSaved(!wrong);
  }

  return (
    <form onSubmit={onSubmit} className="grid w-full max-w-sm justify-items-start gap-4">
      <CodeField
        label="New PIN"
        length={4}
        mask
        value={pin}
        onValueChange={(next) => {
          setPin(next);
          setError({});
        }}
        error={error.pin}
      />
      <CodeField
        label="Repeat the PIN"
        length={4}
        mask
        value={again}
        onValueChange={(next) => {
          setAgain(next);
          setError({});
        }}
        error={error.again}
      />
      <Button type="submit" variant="primary">
        Save PIN
      </Button>
      <p className="text-ui-sm text-success-text" aria-live="polite">
        {saved ? "PIN saved." : ""}
      </p>
    </form>
  );
}
