import { PasswordField } from "./password-field";

export function Example() {
  return (
    <div className="grid w-full max-w-xs gap-4">
      <PasswordField
        label="Current password"
        defaultValue="harbor"
        error="That password does not match this account."
      />
      <PasswordField
        label="Admin password"
        defaultValue="locked-for-now"
        description="Only the account owner can change it."
        disabled
      />
    </div>
  );
}
