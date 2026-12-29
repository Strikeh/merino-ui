import { TextField } from "./text-field";

export function EmailField({ invalid }: { invalid: boolean }) {
  return (
    <TextField
      label="Email"
      description="We only use it to sign you in."
      type="email"
      error={invalid ? "Enter a valid email address." : undefined}
    />
  );
}
