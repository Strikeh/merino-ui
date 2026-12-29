"use client";

import { PasswordField } from "./password-field";

export function Example() {
  return (
    <form
      className="flex w-full max-w-sm flex-col gap-4"
      onSubmit={(event) => event.preventDefault()}
    >
      <PasswordField label="Password" name="password" />
    </form>
  );
}
