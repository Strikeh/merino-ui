"use client";

import { useState, type FormEvent } from "react";
import { Button } from "../button/button";
import { TextField } from "./text-field";

export function Example() {
  const [name, setName] = useState("admin");
  const [error, setError] = useState<string>();
  const [taken, setTaken] = useState("");
  const [checking, setChecking] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setChecking(true);
    setTaken("");
    await new Promise((resolve) => setTimeout(resolve, 900));
    setChecking(false);
    const free = name !== "admin";
    setError(free ? undefined : "That name is taken. Try another.");
    if (free) setTaken(`${name} is yours.`);
  }

  return (
    <form onSubmit={(event) => void onSubmit(event)} className="grid w-full max-w-sm gap-3">
      <TextField
        label="Username"
        value={name}
        onValueChange={(next) => {
          setName(next);
          setError(undefined);
          setTaken("");
        }}
        error={error}
        required
      />
      <Button type="submit" variant="primary" loading={checking} className="justify-self-start">
        Claim name
      </Button>
      <p className="text-ui-sm text-success-text" aria-live="polite">
        {taken}
      </p>
    </form>
  );
}
