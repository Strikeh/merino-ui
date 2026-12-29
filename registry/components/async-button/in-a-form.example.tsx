"use client";

import { useState, type FormEvent } from "react";
import { TextField } from "../text-field/text-field";
import { AsyncButton } from "./async-button";

export function Example() {
  const [name, setName] = useState("Ada Reyes");
  const [error, setError] = useState<string>();

  async function save() {
    if (name.trim() === "") {
      setError("Enter a display name.");
      throw new Error("empty");
    }
    await new Promise((resolve) => setTimeout(resolve, 900));
  }

  return (
    <form
      className="w-full grid max-w-sm gap-3"
      // The button's press saves, and Enter in the field presses the button.
      onSubmit={(event: FormEvent) => event.preventDefault()}
    >
      <TextField
        label="Display name"
        value={name}
        onValueChange={(next) => {
          setName(next);
          setError(undefined);
        }}
        error={error}
      />
      <AsyncButton
        type="submit"
        variant="primary"
        pendingLabel="Saving"
        successLabel="Saved"
        className="justify-self-start"
        onAction={save}
      >
        Save name
      </AsyncButton>
    </form>
  );
}
